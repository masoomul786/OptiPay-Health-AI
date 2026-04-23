from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
import httpx
import json
import base64
import os
import random
from mock_data import PHARMACIES, GROCERY_STORES, FOOD_DELIVERY

app = FastAPI(title="OptiPay Health AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

LM_STUDIO_URL = "http://localhost:1234/v1/chat/completions"
MODEL_NAME = "qwen2-vl-7b-instruct"  # adjust to your local model name

# ─── Schemas ────────────────────────────────────────────────────────────────

class AnalysisRequest(BaseModel):
    manual_text: Optional[str] = None
    allergies: Optional[str] = None
    image_base64: Optional[str] = None
    diet_preference: Optional[str] = None  # "veg", "nonveg", or None

class OrderItem(BaseModel):
    name: str
    store: str
    price: float
    quantity: int = 1

class OrderRequest(BaseModel):
    items: List[OrderItem]
    total: float
    delivery_address: Optional[str] = "123 Demo Street, City"

class DietPreference(BaseModel):
    prefer_cooking: bool = False
    budget: Optional[float] = 1000.0
    allergies: Optional[str] = None

# ─── LM Studio Helper ────────────────────────────────────────────────────────

async def call_lm_studio(messages: list, max_tokens: int = 2000) -> str:
    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": 0.3,
        "stream": False
    }
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp = await client.post(LM_STUDIO_URL, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]
    except Exception as e:
        # Fallback mock response if LM Studio not running
        return _mock_ai_response(messages)

def _mock_ai_response(messages: list) -> str:
    """Fallback when LM Studio is offline — returns realistic mock JSON."""
    last_msg = messages[-1]["content"] if messages else ""
    content_str = str(last_msg)
    
    if "prescription" in content_str.lower() or "medicine" in content_str.lower() or "diagnos" in content_str.lower():
        return json.dumps({
            "detected_medicines": [
                {"name": "Metformin 500mg", "purpose": "Blood sugar control", "frequency": "Twice daily"},
                {"name": "Vitamin C 500mg", "purpose": "Immunity boost", "frequency": "Once daily"},
                {"name": "Omega-3 Capsules", "purpose": "Heart health", "frequency": "Once daily"}
            ],
            "conditions": ["Type 2 Diabetes (suspected)", "Vitamin deficiency"],
            "deficiencies_detected": ["Low Vitamin C", "Omega-3 deficiency", "Blood sugar imbalance"],
            "diet_insight": "Looking at your medicines, it seems you have blood sugar issues and low Vitamin C. I selected low-sugar foods like spinach and lentils to keep your blood sugar stable, and Vitamin C rich foods like oranges to boost your immunity naturally.",
            "diet_plan": {
                "avoid": ["Sugar", "White rice", "Processed foods"],
                "recommended_foods": [
                    {"food": "Spinach", "reason": "Low sugar, high iron — helps with blood sugar stability", "category": "vegetable", "veg": True},
                    {"food": "Oranges", "reason": "Natural Vitamin C — supports your Vitamin C supplement", "category": "fruit", "veg": True},
                    {"food": "Salmon", "reason": "Rich in Omega-3 — complements your Omega-3 capsules", "category": "protein", "veg": False},
                    {"food": "Brown Rice", "reason": "Complex carbs — releases sugar slowly, good for diabetes", "category": "grain", "veg": True},
                    {"food": "Almonds", "reason": "Healthy fats and magnesium — helps insulin sensitivity", "category": "nuts", "veg": True},
                    {"food": "Greek Yogurt", "reason": "Probiotic and protein — supports gut health for diabetics", "category": "dairy", "veg": True},
                    {"food": "Broccoli", "reason": "High fiber, very low sugar — ideal for blood sugar control", "category": "vegetable", "veg": True},
                    {"food": "Lentils", "reason": "Protein and slow-release carbs — keeps blood sugar stable", "category": "legume", "veg": True}
                ],
                "meal_plan": {
                    "breakfast": "Oats with almonds + 1 orange",
                    "lunch": "Brown rice + lentil curry + spinach salad",
                    "dinner": "Grilled salmon + steamed broccoli",
                    "snacks": "Greek yogurt + a handful of almonds"
                }
            },
            "allergy_warnings": [],
            "summary": "Based on the prescription, a diabetic-friendly, vitamin-rich diet has been designed. Medicines target blood sugar regulation and immunity."
        })
    return json.dumps({"error": "Could not parse", "raw": "Mock fallback"})

# ─── Routes ──────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "OptiPay Health AI is running 🚀"}

@app.post("/api/analyze")
async def analyze_prescription(req: AnalysisRequest):
    """Analyze prescription image or text and return medicines + diet plan."""
    
    diet_pref = req.diet_preference if hasattr(req, 'diet_preference') else None
    veg_instruction = ""
    if diet_pref == "veg":
        veg_instruction = "\n\nDIET PREFERENCE: User is VEGETARIAN. Only suggest plant-based foods, dairy, and eggs. No meat, no fish, no seafood."
    elif diet_pref == "nonveg":
        veg_instruction = "\n\nDIET PREFERENCE: User is NON-VEGETARIAN. You may include chicken, fish, eggs, and other meats where nutritionally appropriate."
    else:
        veg_instruction = "\n\nDIET PREFERENCE: Not specified — suggest a balanced mix of veg and non-veg options (mark non-veg items clearly)."

    system_prompt = """You are OptiPay Health AI — a medical and nutrition expert AI agent.

    Your job: Analyze the given prescription or health description, then:
    1. Identify all medicines and their purposes
    2. Identify likely health conditions and deficiencies
    3. Create a simple, personalized diet plan that COMPLEMENTS the medicines.
       Explain in plain language WHY each food was chosen — e.g. "I selected banana because your medicines suggest iron deficiency" or "chicken is selected for protein support".
       - If Vitamin C tablet is prescribed → add oranges, bell peppers, amla etc.
       - If Iron supplement → add spinach, lentils, pomegranate, chicken (if non-veg)
       - If Omega-3 → add fatty fish (non-veg), flaxseeds, walnuts (veg)
       - If diabetic medicines → suggest low-glycemic foods
       - If Vitamin D → add eggs, mushrooms, fortified milk
       - If Vitamin B12 → add eggs, dairy, chicken (non-veg)
       - If protein supplement → add lentils, chickpeas, tofu, chicken (non-veg)
    4. In diet_insight, write 2-3 sentences in simple English explaining what deficiencies/issues were detected from the medicines and why the overall diet was designed this way.
       Example: "Looking at your medicines, it seems you have iron deficiency and low Vitamin C. I selected foods rich in iron like spinach and lentils, and Vitamin C foods like oranges to help your body absorb the iron better."
    5. Flag allergy conflicts if any allergies are mentioned

    STRICT RULES:
    - NEVER suggest beef or pork in any form under any circumstances.
    - Always mark non-vegetarian foods clearly in the "veg" field (true = veg, false = non-veg).
    - Keep reasons short and simple — write like explaining to a patient, not a doctor.

    IMPORTANT: Always respond with ONLY valid JSON. No markdown, no explanation outside JSON.

    JSON Format:
    {
      "detected_medicines": [{"name": "...", "purpose": "...", "frequency": "..."}],
      "conditions": ["..."],
      "deficiencies_detected": ["Iron deficiency", "Vitamin C low", ...],
      "diet_insight": "Simple 2-3 sentence explanation of why this diet was chosen based on medicines...",
      "diet_plan": {
        "avoid": ["..."],
        "recommended_foods": [{"food": "...", "reason": "Simple reason why selected for this patient...", "category": "vegetable|fruit|protein|grain|dairy|nuts|legume", "veg": true}],
        "meal_plan": {"breakfast": "...", "lunch": "...", "dinner": "...", "snacks": "..."}
      },
      "allergy_warnings": ["..."],
      "summary": "..."
    }""" + veg_instruction

    if req.allergies:
        system_prompt += f"\n\nUser allergies to consider: {req.allergies}"

    messages = [{"role": "system", "content": system_prompt}]

    if req.image_base64:
        messages.append({
            "role": "user",
            "content": [
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:image/jpeg;base64,{req.image_base64}"}
                },
                {
                    "type": "text",
                    "text": f"Analyze this medical prescription. Patient allergies: {req.allergies or 'None'}. Return JSON only."
                }
            ]
        })
    else:
        user_text = req.manual_text or "General health consultation"
        messages.append({
            "role": "user",
            "content": f"Patient description: {user_text}\nAllergies: {req.allergies or 'None'}\nReturn JSON only."
        })

    raw = await call_lm_studio(messages, max_tokens=2000)
    
    # Clean and parse JSON
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()
    
    try:
        result = json.loads(raw)
    except:
        result = _mock_ai_response(messages)
        result = json.loads(result)
    
    return {"success": True, "data": result}


@app.post("/api/find-prices")
async def find_best_prices(body: dict):
    """Find and compare prices across mock stores for medicines and groceries."""
    medicines = body.get("medicines", [])
    foods = body.get("foods", [])
    allergies = body.get("allergies", "")
    
    results = {"medicines": [], "groceries": [], "total_savings": 0}
    
    # Process medicines
    for med in medicines:
        med_name = med.get("name", "") if isinstance(med, dict) else str(med)
        prices = []
        for pharmacy in PHARMACIES:
            base_price = random.uniform(5, 20)
            discount = random.uniform(0.05, 0.30)
            final_price = round(base_price * (1 - discount), 2)
            prices.append({
                "store": pharmacy["name"],
                "logo": pharmacy["logo"],
                "original_price": round(base_price, 2),
                "discount_pct": round(discount * 100),
                "final_price": final_price,
                "delivery_time": pharmacy["delivery_time"],
                "in_stock": random.random() > 0.1,
                "url": pharmacy["url"]
            })
        prices.sort(key=lambda x: x["final_price"])
        prices[0]["is_best"] = True
        
        savings = prices[-1]["final_price"] - prices[0]["final_price"]
        results["total_savings"] += savings
        results["medicines"].append({
            "name": med_name,
            "prices": prices,
            "recommended": prices[0]
        })
    
    # Process groceries/foods
    for food in foods:
        food_name = food.get("food", "") if isinstance(food, dict) else str(food)
        # Check allergy
        is_allergen = False
        if allergies:
            allergy_list = [a.strip().lower() for a in allergies.split(",")]
            if any(a in food_name.lower() for a in allergy_list):
                is_allergen = True
        
        prices = []
        for store in GROCERY_STORES:
            base_price = random.uniform(5, 20)
            discount = random.uniform(0.0, 0.25)
            final_price = round(base_price * (1 - discount), 2)
            prices.append({
                "store": store["name"],
                "logo": store["logo"],
                "original_price": round(base_price, 2),
                "discount_pct": round(discount * 100),
                "final_price": final_price,
                "delivery_time": store["delivery_time"],
                "in_stock": random.random() > 0.05,
                "url": store["url"]
            })
        prices.sort(key=lambda x: x["final_price"])
        prices[0]["is_best"] = True
        
        savings = prices[-1]["final_price"] - prices[0]["final_price"]
        results["total_savings"] += savings
        results["groceries"].append({
            "name": food_name,
            "is_allergen": is_allergen,
            "prices": prices,
            "recommended": prices[0] if not is_allergen else None
        })
    
    results["total_savings"] = round(results["total_savings"], 2)
    return {"success": True, "data": results}


@app.get("/api/food-delivery")
async def get_food_delivery_options(meal_type: str = "lunch", conditions: str = ""):
    """Get healthy meal delivery options based on conditions."""
    options = []
    for platform in FOOD_DELIVERY:
        meals = random.sample(platform["meals"], min(3, len(platform["meals"])))
        for meal in meals:
            # Tag as diabetic-friendly etc based on conditions
            tags = meal.get("tags", [])
            if "diabet" in conditions.lower():
                if "low-sugar" in tags or "low-carb" in tags:
                    meal["condition_match"] = True
            options.append({
                **meal,
                "platform": platform["name"],
                "platform_logo": platform["logo"],
                "delivery_time": platform["delivery_time"],
                "delivery_fee": platform["delivery_fee"]
            })
    
    options.sort(key=lambda x: x.get("price", 999))
    return {"success": True, "data": options[:12]}


@app.post("/api/order/place")
async def place_order(req: OrderRequest):
    """Mock order placement — simulates Locus payment."""
    order_id = f"OPH{random.randint(100000, 999999)}"
    return {
        "success": True,
        "order_id": order_id,
        "status": "confirmed",
        "estimated_delivery": "30-45 minutes",
        "payment_method": "Locus Pay",
        "total_paid": req.total,
        "message": f"Order {order_id} confirmed! Payment of ₹{req.total} processed via Locus."
    }


@app.get("/api/savings-report")
async def get_savings_report():
    """Mock monthly savings report."""
    return {
        "success": True,
        "data": {
            "this_month": {
                "medicines_saved": round(random.uniform(5, 20), 2),
                "groceries_saved": round(random.uniform(5, 20), 2),
                "food_delivery_saved": round(random.uniform(5, 20), 2),
            },
            "total_orders": random.randint(8, 20),
            "health_score": random.randint(72, 95),
            "streak_days": random.randint(5, 30)
        }
    }
