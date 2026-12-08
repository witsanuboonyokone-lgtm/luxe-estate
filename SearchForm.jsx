import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useCategories } from '../lib/hooks'
import { btn, input } from './UI'
export default function SearchForm({ initial = {}, showSort = false }) {
  const nav = useNavigate()
  const cats = useCategories()
  const [f, setF] = useState({ q: '', type: '', cat: '', province: '', district: '', min: '', max: '', beds: '', sort: 'newest', ...initial })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    const sp = new URLSearchParams()
    Object.entries(f).forEach(([k, v]) => v && sp.set(k, v))
    nav('/properties?' + sp.toString())
  }
  return (
    <form onSubmit={submit} className="bg-white rounded-xl shadow-lg p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-gray-800">
      <input className={input + ' lg:col-span-2'} placeholder="ค้นหาชื่อประกาศ" value={f.q} onChange={set('q')} />
      <select className={input} value={f.type} onChange={set('type')}><option value="">ซื้อ / เช่า</option><option value="sale">ซื้อ</option><option value="rent">เช่า</option></select>
      <select className={input} value={f.cat} onChange={set('cat')}><option value="">ทุกประเภท</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input className={input} placeholder="จังหวัด" value={f.province} onChange={set('province')} />
      <input className={input} placeholder="เขต / อำเภอ" value={f.district} onChange={set('district')} />
      <input className={input} type="number" min="0" placeholder="ราคาต่ำสุด" value={f.min} onChange={set('min')} />
      <input className={input} type="number" min="0" placeholder="ราคาสูงสุด" value={f.max} onChange={set('max')} />
      <select className={input} value={f.beds} onChange={set('beds')}><option value="">ห้องนอน</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+ ห้อง</option>)}</select>
      {showSort && <select className={input} value={f.sort} onChange={set('sort')}>
        <option value="newest">ใหม่ล่าสุด</option><option value="price_asc">ราคาต่ำ → สูง</option><option value="price_desc">ราคาสูง → ต่ำ</option></select>}
      <button className={btn + ' flex items-center justify-center gap-2 lg:col-span-1'}><Search size={16} />ค้นหา</button>
    </form>
  )
}
