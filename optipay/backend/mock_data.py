"""Mock data for OptiPay Health AI."""

PHARMACIES = [
    {"name": "PharmEasy",       "logo": "💊", "delivery_time": "2-4 hrs",   "url": "https://pharmeasy.in",     "rating": 4.5},
    {"name": "1mg",             "logo": "🏥", "delivery_time": "3-6 hrs",   "url": "https://1mg.com",          "rating": 4.4},
    {"name": "Netmeds",         "logo": "💉", "delivery_time": "4-8 hrs",   "url": "https://netmeds.com",      "rating": 4.2},
    {"name": "Apollo Pharmacy", "logo": "🩺", "delivery_time": "1-3 hrs",   "url": "https://apollopharmacy.in","rating": 4.6},
    {"name": "MedPlus",         "logo": "🔬", "delivery_time": "2-5 hrs",   "url": "https://medplusmart.com",  "rating": 4.1},
]

GROCERY_STORES = [
    {"name": "BigBasket",       "logo": "🛒", "delivery_time": "2-4 hrs",   "url": "https://bigbasket.com",    "rating": 4.5},
    {"name": "Amazon Fresh",    "logo": "📦", "delivery_time": "2-6 hrs",   "url": "https://amazon.in/fresh",  "rating": 4.3},
    {"name": "Blinkit",         "logo": "⚡", "delivery_time": "10-20 min", "url": "https://blinkit.com",      "rating": 4.4},
    {"name": "Zepto",           "logo": "🚀", "delivery_time": "10-15 min", "url": "https://zeptonow.com",     "rating": 4.3},
    {"name": "JioMart",         "logo": "🛍️", "delivery_time": "1-2 days",  "url": "https://jiomart.com",      "rating": 4.0},
    {"name": "Swiggy Instamart","logo": "🏪", "delivery_time": "15-30 min", "url": "https://swiggy.com",       "rating": 4.2},
]

FOOD_DELIVERY = [
    {
        "name": "Swiggy",
        "logo": "🍱",
        "delivery_time": "30-40 min",
        "delivery_fee": 30,
        "meals": [
            {"name": "Quinoa Buddha Bowl",    "description": "Protein-packed quinoa with roasted veggies and tahini dressing",       "price": 10, "calories": 420, "tags": ["low-carb","vegan","high-protein"],        "restaurant": "Green Bowl Co."},
            {"name": "Grilled Chicken Salad", "description": "Lean chicken breast with mixed greens, cucumber and lemon vinaigrette","price": 19, "calories": 380, "tags": ["high-protein","low-carb","diabetic-friendly"],"restaurant": "FitBites"},
            {"name": "Oats Khichdi",          "description": "Slow-cooked oats with lentils and turmeric, gentle on blood sugar",    "price": 16, "calories": 310, "tags": ["diabetic-friendly","low-sugar","fiber-rich"],  "restaurant": "Health Kitchen"},
            {"name": "Palak Dal Bowl",        "description": "Iron-rich spinach dal with brown rice and a wedge of lemon",           "price": 17, "calories": 350, "tags": ["iron-rich","vegan","diabetic-friendly"],      "restaurant": "Desi Health"},
            {"name": "Egg White Omelette",    "description": "Fluffy egg-white omelette with mushrooms, spinach and bell peppers",   "price": 10, "calories": 200, "tags": ["high-protein","low-carb","keto"],            "restaurant": "Protein Hub"},
        ]
    },
    {
        "name": "Zomato",
        "logo": "🍕",
        "delivery_time": "25-45 min",
        "delivery_fee": 25,
        "meals": [
            {"name": "Brown Rice & Dal Combo",  "description": "Wholesome brown rice with protein-rich yellow dal and salad",       "price": 13, "calories": 450, "tags": ["diabetic-friendly","balanced","vegan"],        "restaurant": "Wholesome Kitchen"},
            {"name": "Methi Thepla + Curd",     "description": "Traditional fenugreek flatbread with probiotic-rich curd",          "price": 11, "calories": 290, "tags": ["diabetic-friendly","probiotic","traditional"],  "restaurant": "Ghar Ka Khana"},
            {"name": "Avocado Toast & Eggs",    "description": "Multigrain toast topped with avocado, poached eggs and seeds",      "price": 5, "calories": 440, "tags": ["healthy-fats","vitamin-e","brunch"],           "restaurant": "Cafe Greens"},
            {"name": "Mixed Sprouts Salad",     "description": "Fresh mixed sprouts with tomato, onion, chaat masala and lemon",    "price": 8, "calories": 280, "tags": ["high-protein","vegan","diabetic-friendly"],    "restaurant": "SproutBox"},
            {"name": "Grilled Fish with Veggies","description": "Omega-3 rich grilled fish fillet with steamed seasonal vegetables","price": 9, "calories": 420, "tags": ["omega-3","high-protein","low-carb"],          "restaurant": "Ocean Fresh"},
        ]
    },
    {
        "name": "EatFit",
        "logo": "💪",
        "delivery_time": "35-50 min",
        "delivery_fee": 40,
        "meals": [
            {"name": "High Protein Thali",      "description": "Balanced thali with paneer, dal, roti and sabzi for muscle support","price": 20, "calories": 520, "tags": ["high-protein","balanced","muscle-building"],  "restaurant": "EatFit Kitchen"},
            {"name": "Diabetic Special Meal",   "description": "Low-GI meal crafted by dieticians for blood sugar management",      "price": 8, "calories": 380, "tags": ["diabetic-friendly","low-sugar","low-carb"],   "restaurant": "EatFit Kitchen"},
            {"name": "Immunity Booster Meal",   "description": "Vitamin C and antioxidant-rich meal with amla, citrus and greens",  "price": 16, "calories": 410, "tags": ["vitamin-c","antioxidant","immunity"],         "restaurant": "EatFit Kitchen"},
            {"name": "Heart Healthy Bowl",      "description": "Low-sodium, omega-3 enriched bowl with walnuts and leafy greens",   "price": 18, "calories": 390, "tags": ["omega-3","low-sodium","heart-health"],        "restaurant": "EatFit Kitchen"},
        ]
    }
]
