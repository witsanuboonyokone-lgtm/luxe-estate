import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { clean } from '../lib/format'
import SearchForm from '../components/SearchForm'
import PropertyCard from '../components/PropertyCard'
import { Spinner, Empty, ErrorBox } from '../components/UI'
const PAGE = 9
export default function Listings() {
  const [sp, setSp] = useSearchParams()
  const [items, setItems] = useState([]); const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const page = Math.max(1, Number(sp.get('page')) || 1)
  const key = sp.toString()
  useEffect(() => {
    if (!supabase) return setLoading(false)
    setLoading(true); setError('')
    const g = (k) => sp.get(k) || ''
    let q = supabase.from('properties').select('*, property_images(url,sort_order)', { count: 'exact' }).eq('is_published', true)
    if (clean(g('q'))) q = q.ilike('title', `%${clean(g('q'))}%`)
    if (g('type')) q = q.eq('listing_type', g('type'))
    if (g('cat')) q = q.eq('category_id', g('cat'))
    if (clean(g('province'))) q = q.ilike('province', `%${clean(g('province'))}%`)
    if (clean(g('district'))) q = q.ilike('district', `%${clean(g('district'))}%`)
    if (g('min')) q = q.gte('price', g('min'))
    if (g('max')) q = q.lte('price', g('max'))
    if (g('beds')) q = q.gte('bedrooms', g('beds'))
    const s = g('sort')
    q = s === 'price_asc' ? q.order('price') : s === 'price_desc' ? q.order('price', { ascending: false }) : q.order('created_at', { ascending: false })
    q.range((page - 1) * PAGE, page * PAGE - 1).then(({ data, error, count }) => {
      if (error) setError(error.message)
      setItems(data || []); setCount(count || 0); setLoading(false)
    })
  }, [key])
  const pages = Math.ceil(count / PAGE)
  const go = (n) => { const x = new URLSearchParams(sp); x.set('page', n); setSp(x); window.scrollTo(0, 0) }
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <SearchForm key={key} showSort initial={Object.fromEntries(sp)} />
      <p className="my-6 text-gray-600">พบ {count} รายการ</p>
      {error ? <ErrorBox text={error} /> : loading ? <Spinner /> : items.length === 0 ? <Empty text="ไม่พบทรัพย์ที่ตรงกับเงื่อนไข" /> :
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8 flex-wrap">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => go(n)} className={`w-10 h-10 rounded-lg border ${n === page ? 'bg-navy-800 text-white' : 'bg-white'}`}>{n}</button>
          ))}
        </div>
      )}
    </div>
  )
}
