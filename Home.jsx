import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Home as HomeIcon, Building, Building2, Map as MapIcon, Store, MapPin, Wallet, BedDouble, Search, Check, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCategories } from '../lib/hooks'
import { shortPrice } from '../lib/format'
import PropertyCard from '../components/PropertyCard'
import { Spinner, Empty, ErrorBox } from '../components/UI'
const ICONS = { house: HomeIcon, townhome: Building, condo: Building2, land: MapIcon, commercial: Store }
const SALE = [['', 'ช่วงราคา'], ['0-1000000', 'ไม่เกิน 1 ล้าน'], ['1000000-3000000', '1 - 3 ล้าน'], ['3000000-5000000', '3 - 5 ล้าน'], ['5000000-10000000', '5 - 10 ล้าน'], ['10000000-', '10 ล้านขึ้นไป']]
const RENT = [['', 'ช่วงราคา'], ['0-10000', 'ไม่เกิน 1 หมื่น'], ['10000-30000', '1 - 3 หมื่น'], ['30000-50000', '3 - 5 หมื่น'], ['50000-', '5 หมื่นขึ้นไป']]
const Field = ({ icon, children }) => (
  <label className="relative flex items-center border border-gray-200 rounded-xl bg-white">
    <span className="absolute left-3 text-navy-800 pointer-events-none">{icon}</span>{children}
  </label>)
const sel = 'w-full bg-transparent pl-10 pr-3 py-3 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-navy-700'
export default function Home() {
  const nav = useNavigate(); const cats = useCategories()
  const [tab, setTab] = useState('sale'); const [f, setF] = useState({ province: '', cat: '', range: '', beds: '' })
  const [meta, setMeta] = useState([]); const [popular, setPopular] = useState([])
  const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase) return setLoading(false)
    Promise.all([
      supabase.from('properties').select('category_id,price,listing_type,province').eq('is_published', true).limit(1000),
      supabase.from('properties').select('*, property_images(url,sort_order)').eq('is_published', true)
        .order('is_featured', { ascending: false }).order('created_at', { ascending: false }).limit(4),
    ]).then(([m, p]) => {
      if (m.error || p.error) setError((m.error || p.error).message)
      setMeta(m.data || []); setPopular(p.data || []); setLoading(false)
    })
  }, [])
  const provinces = useMemo(() => [...new Set(meta.map((r) => r.province).filter(Boolean))].sort(), [meta])
  const mins = useMemo(() => {
    const o = {}; meta.filter((r) => r.listing_type === 'sale').forEach((r) => { o[r.category_id] = Math.min(o[r.category_id] ?? Infinity, Number(r.price)) }); return o
  }, [meta])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  function submit(e) {
    e.preventDefault()
    const sp = new URLSearchParams({ type: tab })
    if (f.province) sp.set('province', f.province); if (f.cat) sp.set('cat', f.cat); if (f.beds) sp.set('beds', f.beds)
    if (f.range) { const [a, b] = f.range.split('-'); if (a && a !== '0') sp.set('min', a); if (b) sp.set('max', b) }
    nav('/properties?' + sp.toString())
  }
  return (
    <>
      <section className="relative bg-cover bg-center" style={{ backgroundImage: "url('/hero.jpg'), linear-gradient(135deg,#e0f2fe,#bfdbfe)" }}>
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-32 md:pt-20 md:pb-40">
          <h1 className="text-4xl md:text-6xl font-bold text-navy-900 leading-tight">ค้นหาบ้านในฝัน<br />ได้ง่ายกว่าเดิม</h1>
          <p className="mt-4 text-lg md:text-xl font-medium text-gray-800">บ้าน คอนโด ที่ดิน ทั่วไทย พร้อมให้คุณเลือก</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-navy-900 font-medium">
            {['ข้อมูลครบ', 'เชื่อถือได้', 'อัปเดตทุกวัน'].map((t) => <span key={t} className="flex items-center gap-1"><Check size={18} className="text-navy-800" />{t}</span>)}
          </div>
        </div>
      </section>
      <div className="relative max-w-6xl mx-auto px-4 -mt-24 md:-mt-28">
        <div className="flex gap-1">
          {[['sale', 'ซื้อ'], ['rent', 'เช่า']].map(([k, t]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`px-6 py-2.5 rounded-t-xl font-semibold ${tab === k ? 'bg-navy-800 text-white' : 'bg-white/90 text-gray-700'}`}>{t}</button>))}
        </div>
        <form onSubmit={submit} className="bg-white rounded-b-2xl rounded-tr-2xl shadow-xl p-4 grid gap-3 md:grid-cols-5">
          <Field icon={<MapPin size={18} />}><select className={sel} value={f.province} onChange={set('province')}><option value="">เลือกจังหวัด</option>{provinces.map((p) => <option key={p}>{p}</option>)}</select></Field>
          <Field icon={<HomeIcon size={18} />}><select className={sel} value={f.cat} onChange={set('cat')}><option value="">ประเภทสังหาฯ</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field icon={<Wallet size={18} />}><select className={sel} value={f.range} onChange={set('range')}>{(tab === 'sale' ? SALE : RENT).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
          <Field icon={<BedDouble size={18} />}><select className={sel} value={f.beds} onChange={set('beds')}><option value="">จำนวนห้องนอน</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+ ห้องนอน</option>)}</select></Field>
          <button className="bg-navy-800 hover:bg-navy-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 py-3"><Search size={18} />ค้นหา</button>
        </form>
      </div>
      {cats.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 mt-6">
          <div className="bg-blue-50 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-5 gap-4">
            {cats.map((c) => { const I = ICONS[c.slug] || HomeIcon; return (
              <Link key={c.id} to={`/properties?cat=${c.id}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white">
                <I size={34} className="text-navy-800 shrink-0" strokeWidth={1.5} />
                <span><span className="block font-semibold">{c.name}</span>
                  <span className="block text-sm text-gray-500">{mins[c.id] ? `เริ่ม ${shortPrice(mins[c.id])}` : 'ดูทั้งหมด'}</span></span>
              </Link>) })}
          </div>
        </div>)}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-navy-900">อสังหายอดนิยม</h2>
          <Link to="/properties" className="text-navy-800 font-medium flex items-center gap-1">ดูทั้งหมด <ArrowRight size={16} /></Link>
        </div>
        {error ? <ErrorBox text={error} /> : loading ? <Spinner /> : popular.length === 0 ? <Empty text="ยังไม่มีประกาศ" /> :
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{popular.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
      </section>
    </>
  )
}
