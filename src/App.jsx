import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import { useAuth } from './lib/auth'
import { Spinner } from './components/UI'
import Home from './pages/Home'
import Listings from './pages/Listings'
import Detail from './pages/Detail'
import Login from './pages/Login'
import Favorites from './pages/Favorites'
import AdminLayout from './admin/AdminLayout'
import AdminProperties from './admin/AdminProperties'
import PropertyForm from './admin/PropertyForm'
import AdminCategories from './admin/AdminCategories'
import AdminUsers from './admin/AdminUsers'
function RequireAdmin({ children }) {
  const { loading, isAdmin, user } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <div className="text-center py-20">บัญชีนี้ไม่มีสิทธิ์ Admin</div>
  return children
}
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/properties" element={<Listings />} />
        <Route path="/properties/:id" element={<Detail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<AdminProperties />} />
          <Route path="new" element={<PropertyForm />} />
          <Route path="edit/:id" element={<PropertyForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
        <Route path="*" element={<div className="text-center py-20">ไม่พบหน้านี้</div>} />
      </Route>
    </Routes>
  )
}
