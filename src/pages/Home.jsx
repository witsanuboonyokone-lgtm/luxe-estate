import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCategories } from '../lib/hooks'
import SearchForm from '../components/SearchForm'
import PropertyCard from '../components/PropertyCard'
import { Spinner, Empty, ErrorBox } from '../components/UI'
const SEL = '*, property_images(url,sort_order)'
function Section({ title, items, loading, error }) {
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-bold text-navy-900 mb-6">{title}</h2>
      {error ? <ErrorBox text={error} /> : loading ? <Spinner /> : items.length === 0 ? <Empty text="ยังไม่มีประกาศ" /> :
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
    </section>
  )
}
export default function Home() {
  const cats = useCategories()
  const [featured, setFeatured] = useState([]); const [latest, setLatest] = useState([])
  const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase) return setLoading(false)
    Promise.all([
      supabase.from('properties').select(SEL).eq('is_published', true).eq('is_featured', true).order('created_at', { ascending: false }).limit(6),
      supabase.from('properties').select(SEL).eq('is_published', true).order('created_at', { ascending: false }).limit(6),
    ]).then(([a, b]) => {
      if (a.error || b.error) setError((a.error || b.error).message)
      setFeatured(a.data || []); setLatest(b.data || []); setLoading(false)
    })
  }, [])
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center mb-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">ค้นหาบ้านในฝันของคุณ</h1>
          <p className="text-gray-300">อสังหาริมทรัพย์คุณภาพ ซื้อ-เช่า ทั่วประเทศ</p>
        </div>
        <div className="max-w-5xl mx-auto"><SearchForm /></div>
      </section>
      <section className="max-w-6xl mx-auto px-4 pt-10">
        <h2 className="text-2xl font-bold text-navy-900 mb-6">หมวดหมู่</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {cats.map((c) => <Link key={c.id} to={`/properties?cat=${c.id}`} className="bg-white rounded-xl p-5 text-center shadow-sm hover:shadow-md font-medium text-navy-800">{c.name}</Link>)}
        </div>
      </section>
      <Section title="ทรัพย์แนะนำ" items={featured} loading={loading} error={error} />
      <Section title="ประกาศล่าสุด" items={latest} loading={loading} error={error} />
    </>
  )
}
