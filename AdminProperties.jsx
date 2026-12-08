import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, Eye, EyeOff, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { clean, money } from '../lib/format'
import { useToast } from '../components/Toast'
import { Spinner, Empty, ErrorBox, Confirm, input } from '../components/UI'
export default function AdminProperties() {
  const toast = useToast()
  const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [del, setDel] = useState(null)
  const [stats, setStats] = useState({ total: 0, published: 0, featured: 0, inquiries: 0 })
  const load = useCallback(async () => {
    setLoading(true)
    let r = supabase.from('properties').select('id,title,price,listing_type,province,is_published,is_featured,created_at').order('created_at', { ascending: false }).limit(200)
    if (clean(q)) r = r.ilike('title', `%${clean(q)}%`)
    if (status) r = r.eq('is_published', status === 'on')
    const { data, error } = await r
    if (error) setError(error.message); else setError('')
    setRows(data || []); setLoading(false)
    const c = (t, fn = (x) => x) => fn(supabase.from(t).select('id', { count: 'exact', head: true }))
    const [a, b, d, e] = await Promise.all([c('properties'), c('properties', (x) => x.eq('is_published', true)),
      c('properties', (x) => x.eq('is_featured', true)), c('inquiries')])
    setStats({ total: a.count || 0, published: b.count || 0, featured: d.count || 0, inquiries: e.count || 0 })
  }, [q, status])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])
  async function patch(id, v) {
    const { error } = await supabase.from('properties').update(v).eq('id', id)
    if (error) return toast(error.message, 'error'); toast('บันทึกสำเร็จ'); load()
  }
  async function remove() {
    const { data: imgs } = await supabase.from('property_images').select('storage_path').eq('property_id', del.id)
    if (imgs?.length) await supabase.storage.from('property-images').remove(imgs.map((i) => i.storage_path))
    const { error } = await supabase.from('properties').delete().eq('id', del.id)
    setDel(null); if (error) return toast(error.message, 'error'); toast('ลบประกาศแล้ว'); load()
  }
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[['ประกาศทั้งหมด', stats.total], ['เผยแพร่', stats.published], ['แนะนำ', stats.featured], ['ข้อความติดต่อ', stats.inquiries]].map(([l, v]) => (
          <div key={l} className="bg-white rounded-xl shadow-sm p-4"><div className="text-gray-500 text-sm">{l}</div><div className="text-2xl font-bold text-navy-800">{v}</div></div>))}
      </div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <input className={input + ' max-w-xs'} placeholder="ค้นหาชื่อประกาศ" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={input + ' max-w-[10rem]'} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">ทุกสถานะ</option><option value="on">เผยแพร่</option><option value="off">ปิดอยู่</option></select>
      </div>
      {error ? <ErrorBox text={error} /> : loading ? <Spinner /> : rows.length === 0 ? <Empty text="ยังไม่มีประกาศ" /> : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm"><thead className="bg-gray-100 text-left"><tr><th className="p-3">ชื่อ</th><th>ประเภท</th><th>ราคา</th><th>จังหวัด</th><th>สถานะ</th><th className="pr-3 text-right">จัดการ</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-t"><td className="p-3 max-w-xs truncate">{r.title}</td><td>{r.listing_type === 'rent' ? 'เช่า' : 'ขาย'}</td><td>{money(r.price)}</td><td>{r.province}</td>
                <td>{r.is_published ? <span className="text-green-700">เผยแพร่</span> : <span className="text-gray-500">ปิด</span>}</td>
                <td className="pr-3"><div className="flex gap-2 justify-end">
                  <button title="เปิด/ปิด" onClick={() => patch(r.id, { is_published: !r.is_published })}>{r.is_published ? <Eye size={18} /> : <EyeOff size={18} />}</button>
                  <button title="แนะนำ" onClick={() => patch(r.id, { is_featured: !r.is_featured })}><Star size={18} className={r.is_featured ? 'fill-amber-400 text-amber-500' : ''} /></button>
                  <Link title="แก้ไข" to={`/admin/edit/${r.id}`}><Pencil size={18} /></Link>
                  <button title="ลบ" onClick={() => setDel(r)}><Trash2 size={18} className="text-red-600" /></button></div></td></tr>))}</tbody></table>
        </div>)}
      <Confirm open={!!del} text={`ลบประกาศ "${del?.title}" ถาวร? การกระทำนี้ย้อนกลับไม่ได้`} onYes={remove} onNo={() => setDel(null)} />
    </div>
  )
}
