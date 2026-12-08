import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useCategories } from '../lib/hooks'
import { useToast } from '../components/Toast'
import { Spinner, btn, input } from '../components/UI'
const EMPTY = { title: '', description: '', listing_type: 'sale', category_id: '', price: '', province: '', district: '', address: '',
  latitude: '', longitude: '', bedrooms: 0, bathrooms: 0, parking: 0, usable_area: '', land_area: '', amenities: '',
  agent_name: '', agent_phone: '', agent_line: '', is_published: false, is_featured: false }
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX = 5 * 1024 * 1024
const num = (v) => (v === '' || v == null ? null : Number(v))
const L = ({ t, children }) => <label className="block text-sm"><span className="text-gray-600">{t}</span>{children}</label>
export default function PropertyForm() {
  const { id } = useParams(); const nav = useNavigate(); const toast = useToast(); const { user } = useAuth(); const cats = useCategories()
  const [f, setF] = useState(EMPTY); const [images, setImages] = useState([]); const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(!!id); const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  async function loadImages() {
    const { data } = await supabase.from('property_images').select('*').eq('property_id', id).order('sort_order'); setImages(data || [])
  }
  useEffect(() => {
    if (!id) return
    supabase.from('properties').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error) toast(error.message, 'error')
      else setF({ ...EMPTY, ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v ?? EMPTY[k] ?? ''])), amenities: (data.amenities || []).join(', ') })
      setLoading(false)
    })
    loadImages()
  }, [id])
  function pick(e) {
    const ok = []
    for (const file of e.target.files) {
      if (!OK_TYPES.includes(file.type)) { toast(`${file.name}: รองรับเฉพาะ JPG/PNG/WEBP`, 'error'); continue }
      if (file.size > MAX) { toast(`${file.name}: ใหญ่เกิน 5MB`, 'error'); continue }
      ok.push(file)
    }
    setFiles(ok); e.target.value = ''
  }
  async function removeImage(im) {
    await supabase.storage.from('property-images').remove([im.storage_path])
    const { error } = await supabase.from('property_images').delete().eq('id', im.id)
    if (error) return toast(error.message, 'error'); toast('ลบรูปแล้ว'); loadImages()
  }
  async function submit(e) {
    e.preventDefault()
    if (f.title.trim().length < 3) return toast('ชื่อประกาศต้องมีอย่างน้อย 3 ตัวอักษร', 'error')
    if (!f.province.trim()) return toast('กรุณาระบุจังหวัด', 'error')
    if (f.price === '' || Number(f.price) < 0) return toast('ราคาไม่ถูกต้อง', 'error')
    setBusy(true)
    const row = { title: f.title.trim(), description: f.description || null, listing_type: f.listing_type, category_id: f.category_id || null,
      price: Number(f.price), province: f.province.trim(), district: f.district || null, address: f.address || null,
      latitude: num(f.latitude), longitude: num(f.longitude), bedrooms: Number(f.bedrooms) || 0, bathrooms: Number(f.bathrooms) || 0, parking: Number(f.parking) || 0,
      usable_area: num(f.usable_area), land_area: num(f.land_area), amenities: f.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      agent_name: f.agent_name || null, agent_phone: f.agent_phone || null, agent_line: f.agent_line || null,
      is_published: f.is_published, is_featured: f.is_featured }
    let pid = id
    if (id) { const { error } = await supabase.from('properties').update(row).eq('id', id); if (error) { setBusy(false); return toast(error.message, 'error') } }
    else { const { data, error } = await supabase.from('properties').insert({ ...row, created_by: user.id }).select('id').single(); if (error) { setBusy(false); return toast(error.message, 'error') } pid = data.id }
    let fail = 0; let order = images.length
    for (const file of files) {
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
      const path = `${pid}/${crypto.randomUUID()}.${ext}`
      const up = await supabase.storage.from('property-images').upload(path, file, { contentType: file.type })
      if (up.error) { fail++; continue }
      const url = supabase.storage.from('property-images').getPublicUrl(path).data.publicUrl
      const ins = await supabase.from('property_images').insert({ property_id: pid, url, storage_path: path, sort_order: order++ })
      if (ins.error) fail++
    }
    setBusy(false)
    if (fail) toast(`บันทึกประกาศแล้ว แต่อัปโหลดรูปไม่สำเร็จ ${fail} รูป`, 'error'); else toast('บันทึกสำเร็จ')
    nav('/admin')
  }
  if (loading) return <Spinner />
  return (
    <form onSubmit={submit} className="bg-white rounded-xl shadow-sm p-6 grid gap-4 md:grid-cols-2">
      <h1 className="text-xl font-bold md:col-span-2">{id ? 'แก้ไขประกาศ' : 'เพิ่มประกาศ'}</h1>
      <div className="md:col-span-2"><L t="ชื่อประกาศ *"><input className={input} value={f.title} onChange={set('title')} /></L></div>
      <L t="ประเภทประกาศ"><select className={input} value={f.listing_type} onChange={set('listing_type')}><option value="sale">ขาย</option><option value="rent">เช่า</option></select></L>
      <L t="หมวดหมู่"><select className={input} value={f.category_id} onChange={set('category_id')}><option value="">-</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></L>
      <L t="ราคา (บาท) *"><input className={input} type="number" min="0" value={f.price} onChange={set('price')} /></L>
      <L t="จังหวัด *"><input className={input} value={f.province} onChange={set('province')} /></L>
      <L t="เขต / อำเภอ"><input className={input} value={f.district} onChange={set('district')} /></L>
      <L t="ที่อยู่"><input className={input} value={f.address} onChange={set('address')} /></L>
      <L t="ละติจูด"><input className={input} type="number" step="any" value={f.latitude} onChange={set('latitude')} /></L>
      <L t="ลองจิจูด"><input className={input} type="number" step="any" value={f.longitude} onChange={set('longitude')} /></L>
      <L t="ห้องนอน"><input className={input} type="number" min="0" value={f.bedrooms} onChange={set('bedrooms')} /></L>
      <L t="ห้องน้ำ"><input className={input} type="number" min="0" value={f.bathrooms} onChange={set('bathrooms')} /></L>
      <L t="ที่จอดรถ"><input className={input} type="number" min="0" value={f.parking} onChange={set('parking')} /></L>
      <L t="พื้นที่ใช้สอย (ตร.ม.)"><input className={input} type="number" min="0" step="any" value={f.usable_area} onChange={set('usable_area')} /></L>
      <L t="ขนาดที่ดิน (ตร.ว.)"><input className={input} type="number" min="0" step="any" value={f.land_area} onChange={set('land_area')} /></L>
      <div className="md:col-span-2"><L t="สิ่งอำนวยความสะดวก (คั่นด้วย ,)"><input className={input} value={f.amenities} onChange={set('amenities')} placeholder="สระว่ายน้ำ, ฟิตเนส, ที่จอดรถ" /></L></div>
      <div className="md:col-span-2"><L t="รายละเอียด"><textarea rows="5" className={input} value={f.description} onChange={set('description')} /></L></div>
      <L t="ชื่อผู้ลงประกาศ"><input className={input} value={f.agent_name} onChange={set('agent_name')} /></L>
      <L t="เบอร์โทร"><input className={input} value={f.agent_phone} onChange={set('agent_phone')} /></L>
      <L t="LINE ID"><input className={input} value={f.agent_line} onChange={set('agent_line')} /></L>
      <div className="flex gap-6 items-end pb-2">
        <label className="flex gap-2"><input type="checkbox" checked={f.is_published} onChange={set('is_published')} />เผยแพร่</label>
        <label className="flex gap-2"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} />แนะนำ</label>
      </div>
      <div className="md:col-span-2">
        <L t="รูปภาพ (JPG/PNG/WEBP ไม่เกิน 5MB เลือกได้หลายรูป)"><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={pick} className="block mt-1" /></L>
        {files.length > 0 && <p className="text-sm text-gray-500 mt-1">จะอัปโหลด {files.length} รูปเมื่อกดบันทึก</p>}
        <div className="flex gap-3 flex-wrap mt-3">{images.map((im) => (
          <div key={im.id} className="relative"><img src={im.url} className="h-24 w-32 object-cover rounded" />
            <button type="button" onClick={() => removeImage(im)} className="absolute top-1 right-1 bg-white/90 rounded p-1"><Trash2 size={14} className="text-red-600" /></button></div>))}</div>
      </div>
      <div className="md:col-span-2 flex gap-3"><button className={btn} disabled={busy}>{busy ? 'กำลังบันทึก...' : 'บันทึก'}</button>
        <button type="button" className="px-4 py-2 border rounded-lg" onClick={() => nav('/admin')}>ยกเลิก</button></div>
    </form>
  )
}
