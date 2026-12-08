import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Phone, MessageCircle, Heart, BedDouble, Bath, Ruler, MapPin, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { money, typeLabel } from '../lib/format'
import { useToast } from '../components/Toast'
import { Spinner, ErrorBox, btn, input } from '../components/UI'
export default function Detail() {
  const { id } = useParams(); const { user } = useAuth(); const toast = useToast()
  const [p, setP] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const [idx, setIdx] = useState(0); const [fav, setFav] = useState(false)
  const [inq, setInq] = useState({ name: '', phone: '', message: '' })
  useEffect(() => {
    setLoading(true)
    supabase.from('properties').select('*, property_images(url,sort_order), property_categories(name)').eq('id', id).eq('is_published', true).maybeSingle()
      .then(({ data, error }) => { if (error) setError(error.message); setP(data); setLoading(false) })
  }, [id])
  useEffect(() => {
    if (!user) return setFav(false)
    supabase.from('favorites').select('id').eq('user_id', user.id).eq('property_id', id).maybeSingle().then(({ data }) => setFav(!!data))
  }, [user, id])
  async function toggleFav() {
    if (!user) return toast('กรุณาเข้าสู่ระบบก่อน', 'error')
    const { error } = fav ? await supabase.from('favorites').delete().eq('user_id', user.id).eq('property_id', id)
      : await supabase.from('favorites').insert({ user_id: user.id, property_id: id })
    if (error) return toast(error.message, 'error')
    setFav(!fav); toast(fav ? 'นำออกจากรายการโปรดแล้ว' : 'บันทึกรายการโปรดแล้ว')
  }
  async function sendInquiry(e) {
    e.preventDefault()
    if (!inq.name.trim()) return toast('กรุณากรอกชื่อ', 'error')
    const { error } = await supabase.from('inquiries').insert({ property_id: id, user_id: user?.id ?? null, ...inq })
    if (error) return toast(error.message, 'error')
    toast('ส่งข้อความเรียบร้อย'); setInq({ name: '', phone: '', message: '' })
  }
  if (loading) return <Spinner />
  if (error) return <div className="max-w-6xl mx-auto px-4"><ErrorBox text={error} /></div>
  if (!p) return <div className="text-center py-20">ไม่พบประกาศนี้ <Link className="underline" to="/properties">กลับไปค้นหา</Link></div>
  const imgs = [...(p.property_images || [])].sort((a, b) => a.sort_order - b.sort_order)
  const hasMap = p.latitude != null && p.longitude != null
  const d = 0.005
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <div className="aspect-[16/10] bg-gray-200 rounded-xl overflow-hidden">
            {imgs[idx] ? <img src={imgs[idx].url} alt={p.title} className="w-full h-full object-cover" /> : <div className="h-full flex items-center justify-center text-gray-400">ไม่มีรูปภาพ</div>}
          </div>
          {imgs.length > 1 && <div className="flex gap-2 mt-2 overflow-x-auto">{imgs.map((im, i) => (
            <img key={im.url} src={im.url} loading="lazy" onClick={() => setIdx(i)} className={`h-16 w-24 object-cover rounded cursor-pointer ${i === idx ? 'ring-2 ring-navy-800' : ''}`} />))}</div>}
        </div>
        <div>
          <span className="text-xs bg-navy-900 text-white px-2 py-1 rounded">{typeLabel(p.listing_type)}</span>
          <h1 className="text-2xl font-bold text-navy-900 mt-2">{p.title}</h1>
          <div className="text-gray-500 flex items-center gap-1 mt-1"><MapPin size={16} />{[p.address, p.district, p.province].filter(Boolean).join(', ')}</div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <Stat icon={<BedDouble size={18} />} l="ห้องนอน" v={p.bedrooms} /><Stat icon={<Bath size={18} />} l="ห้องน้ำ" v={p.bathrooms} />
          <Stat icon={<Ruler size={18} />} l="พื้นที่ใช้สอย" v={p.usable_area ? p.usable_area + ' ตร.ม.' : '-'} /><Stat icon={<Ruler size={18} />} l="ที่ดิน" v={p.land_area ? p.land_area + ' ตร.ว.' : '-'} />
        </div>
        {p.description && <div><h2 className="font-semibold mb-2">รายละเอียด</h2><p className="whitespace-pre-line text-gray-700">{p.description}</p></div>}
        {p.amenities?.length > 0 && <div><h2 className="font-semibold mb-2">สิ่งอำนวยความสะดวก</h2>
          <div className="grid grid-cols-2 gap-2">{p.amenities.map((a) => <div key={a} className="flex items-center gap-2 text-gray-700"><Check size={16} className="text-navy-700" />{a}</div>)}</div></div>}
        {hasMap && <div><h2 className="font-semibold mb-2">แผนที่</h2>
          <iframe title="map" loading="lazy" className="w-full h-72 rounded-xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${p.longitude - d},${p.latitude - d},${p.longitude + d},${p.latitude + d}&marker=${p.latitude},${p.longitude}&layer=mapnik`} /></div>}
      </div>
      <aside className="space-y-4">
        <div className="bg-white rounded-xl shadow p-5 space-y-3">
          <div className="text-3xl font-bold text-navy-800">{money(p.price)}{p.listing_type === 'rent' && <span className="text-base font-normal">/เดือน</span>}</div>
          <div className="text-sm text-gray-500">{p.property_categories?.name}</div>
          <hr />
          <div className="font-semibold">{p.agent_name || 'ผู้ลงประกาศ'}</div>
          {p.agent_phone && <a href={`tel:${p.agent_phone}`} className={btn + ' flex items-center justify-center gap-2'}><Phone size={16} />โทร {p.agent_phone}</a>}
          {p.agent_line && <a href={`https://line.me/ti/p/~${encodeURIComponent(p.agent_line.replace(/^@/, ''))}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white"><MessageCircle size={16} />LINE</a>}
          <button onClick={toggleFav} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border"><Heart size={16} className={fav ? 'fill-red-500 text-red-500' : ''} />{fav ? 'บันทึกแล้ว' : 'บันทึกรายการโปรด'}</button>
        </div>
        <form onSubmit={sendInquiry} className="bg-white rounded-xl shadow p-5 space-y-3">
          <h3 className="font-semibold">สนใจทรัพย์นี้</h3>
          <input className={input} placeholder="ชื่อ" value={inq.name} onChange={(e) => setInq({ ...inq, name: e.target.value })} />
          <input className={input} placeholder="เบอร์โทร" value={inq.phone} onChange={(e) => setInq({ ...inq, phone: e.target.value })} />
          <textarea className={input} rows="3" placeholder="ข้อความ" value={inq.message} onChange={(e) => setInq({ ...inq, message: e.target.value })} />
          <button className={btn + ' w-full'}>ส่งข้อความ</button>
        </form>
      </aside>
    </div>
  )
}
const Stat = ({ icon, l, v }) => <div className="bg-white rounded-lg p-3 shadow-sm"><div className="flex items-center gap-1 text-gray-500">{icon}{l}</div><div className="font-semibold mt-1">{v ?? '-'}</div></div>
