import { Link, Outlet, NavLink } from 'react-router-dom'
import { Home, Heart, User, LogOut, PlusCircle, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { isConfigured } from '../lib/supabase'
const links = [['/properties?type=sale', 'ซื้อบ้าน'], ['/properties?type=rent', 'เช่าบ้าน'], ['/properties', 'ค้นหาทรัพย์ทั้งหมด']]
export default function Layout() {
  const { user, isAdmin, signOut } = useAuth()
  const nav = links.map(([to, t]) => <Link key={t} to={to} className="whitespace-nowrap hover:text-navy-800">{t}</Link>)
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="bg-navy-800 text-white rounded-lg p-1.5"><Home size={22} /></span>
            <span className="leading-tight"><span className="block text-xl font-bold text-navy-800">HomePlus</span>
              <span className="block text-[10px] text-gray-500">บ้านที่ใช่...เริ่มต้นที่นี่</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'text-navy-800 border-b-2 border-navy-800 py-5' : 'hover:text-navy-800'}>หน้าหลัก</NavLink>
            {nav}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            {user && <Link to="/favorites" title="รายการโปรด" className="text-gray-700 hover:text-navy-800"><Heart size={20} /></Link>}
            {user ? <button onClick={signOut} className="flex items-center gap-1 text-gray-700 hover:text-navy-800"><LogOut size={18} /><span className="hidden sm:inline">ออกจากระบบ</span></button>
              : <Link to="/login" className="flex items-center gap-1 text-gray-700 hover:text-navy-800"><User size={18} />เข้าสู่ระบบ</Link>}
            {isAdmin && <>
              <Link to="/admin" className="hidden sm:flex items-center gap-1 text-gray-700 hover:text-navy-800"><LayoutDashboard size={18} />หลังบ้าน</Link>
              <Link to="/admin/new" className="flex items-center gap-1 bg-navy-800 text-white rounded-full px-4 py-2 hover:bg-navy-700"><PlusCircle size={16} />ลงประกาศ</Link></>}
          </div>
        </div>
        <div className="md:hidden flex gap-5 overflow-x-auto px-4 pb-3 text-sm font-medium text-gray-700">
          <Link to="/" className="whitespace-nowrap">หน้าหลัก</Link>{nav}{isAdmin && <Link to="/admin" className="whitespace-nowrap">หลังบ้าน</Link>}
        </div>
      </header>
      {!isConfigured && <div className="bg-amber-100 text-amber-900 text-center py-2 text-sm">ยังไม่ได้ตั้งค่า VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</div>}
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-navy-900 text-gray-300 text-center text-sm py-6">© HomePlus</footer>
    </div>
  )
}
