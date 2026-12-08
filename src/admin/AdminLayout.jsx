import { NavLink, Outlet } from 'react-router-dom'
const t = ({ isActive }) => `px-4 py-2 rounded-lg ${isActive ? 'bg-navy-800 text-white' : 'bg-white border'}`
export default function AdminLayout() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex gap-2 mb-6 flex-wrap">
        <NavLink end to="/admin" className={t}>ประกาศ</NavLink>
        <NavLink to="/admin/new" className={t}>+ เพิ่มประกาศ</NavLink>
        <NavLink to="/admin/categories" className={t}>หมวดหมู่</NavLink>
        <NavLink to="/admin/users" className={t}>ผู้ใช้งาน</NavLink>
      </div>
      <Outlet />
    </div>
  )
}
