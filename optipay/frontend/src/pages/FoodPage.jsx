// Redirected - food is now integrated into the AI auto-select flow
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
export default function FoodPage() {
  const navigate = useNavigate()
  useEffect(() => navigate('/review'), [])
  return null
}
