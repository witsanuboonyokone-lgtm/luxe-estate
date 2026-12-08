import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import PropertyCard from '../components/PropertyCard'
import { Spinner, Empty, ErrorBox } from '../components/UI'
export default function Favorites() {
  const { user, loading: al } = useAuth()
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  useEffect(() => {
    if (!user) return
    supabase.from('favorites').select('properties(*, property_images(url,sort_order))').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data, error }) => { if (error) setError(error.message); setItems((data || []).map((r) => r.properties).filter(Boolean)); setLoading(false) })
  }, [user])
  if (al) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-navy-900 mb-6">รายการโปรด</h1>
      {error ? <ErrorBox text={error} /> : loading ? <Spinner /> : items.length === 0 ? <Empty text="ยังไม่มีรายการโปรด" /> :
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
    </div>
  )
}
