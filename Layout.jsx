import { Link, Outlet, NavLink } from 'react-router-dom'
import { Building2, Heart, LogIn, LogOut, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { isConfigured } from '../lib/supabase'
export default function Layout() {
  const { user, isAdmin, signOut } = useAuth()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-navy-900 text-white sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-lg"><Building2 /> Luxe Estate</Link>
          <nav className="flex items-center gap-4 text-sm">
            <NavLink to="/properties" className="hover:text-gray-300">ค้นหาทรัพย์</NavLink>
            {user && <NavLink to="/favorites" className="flex items-center gap-1 hover:text-gray-300"><Heart size={16} />รายการโปรด</NavLink>}
            {isAdmin && <NavLink to="/admin" className="flex items-center gap-1 hover:text-gray-300"><LayoutDashboard size={16} />หลังบ้าน</NavLink>}
            {user ? <button onClick={signOut} className="flex items-center gap-1 hover:text-gray-300"><LogOut size={16} />ออก</button>
              : <NavLink to="/login" className="flex items-center gap-1 hover:text-gray-300"><LogIn size={16} />เข้าสู่ระบบ</NavLink>}
          </nav>
        </div>
      </header>
      {!isConfigured && <div className="bg-amber-100 text-amber-900 text-center py-2 text-sm">ยังไม่ได้ตั้งค่า VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</div>}
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-navy-900 text-gray-400 text-center text-sm py-6">© Luxe Estate</footer>
    </div>
  )
}
