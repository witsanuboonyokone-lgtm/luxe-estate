import { Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useToast } from './Toast'
export default function FavButton({ id }) {
  const { user, favs, toggleFav } = useAuth(); const toast = useToast(); const nav = useNavigate()
  const on = favs.has(id)
  async function click() {
    if (!user) { toast('กรุณาเข้าสู่ระบบก่อนบันทึกรายการโปรด', 'error'); return nav('/login') }
    const r = await toggleFav(id)
    if (r.error) toast(r.error.message, 'error'); else toast(r.added ? 'บันทึกรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว')
  }
  return (
    <button onClick={click} aria-label="รายการโปรด" className="absolute top-3 right-3 bg-white/90 hover:bg-white rounded-full p-2 shadow">
      <Heart size={18} className={on ? 'fill-red-500 text-red-500' : 'text-gray-500'} />
    </button>
  )
}
