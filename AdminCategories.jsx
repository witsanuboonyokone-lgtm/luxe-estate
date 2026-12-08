import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'
import { Confirm, Empty, btn, input } from '../components/UI'
const slugify = (s) => s.trim().toLowerCase().replace(/\s+/g, '-') || Math.random().toString(36).slice(2, 8)
export default function AdminCategories() {
  const toast = useToast(); const [rows, setRows] = useState([]); const [name, setName] = useState(''); const [del, setDel] = useState(null)
  const load = () => supabase.from('property_categories').select('*').order('name').then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  async function add(e) {
    e.preventDefault(); if (!name.trim()) return toast('กรุณากรอกชื่อหมวดหมู่', 'error')
    const { error } = await supabase.from('property_categories').insert({ name: name.trim(), slug: slugify(name) })
    if (error) return toast(error.message, 'error'); setName(''); toast('เพิ่มหมวดหมู่แล้ว'); load()
  }
  async function remove() {
    const { error } = await supabase.from('property_categories').delete().eq('id', del.id); setDel(null)
    if (error) return toast(error.message, 'error'); toast('ลบแล้ว'); load()
  }
  return (
    <div className="max-w-xl">
      <form onSubmit={add} className="flex gap-2 mb-4"><input className={input} placeholder="ชื่อหมวดหมู่ใหม่" value={name} onChange={(e) => setName(e.target.value)} /><button className={btn}>เพิ่ม</button></form>
      {rows.length === 0 ? <Empty /> : <div className="bg-white rounded-xl shadow-sm divide-y">{rows.map((r) => (
        <div key={r.id} className="flex justify-between p-3"><span>{r.name}</span><button onClick={() => setDel(r)}><Trash2 size={18} className="text-red-600" /></button></div>))}</div>}
      <Confirm open={!!del} text={`ลบหมวดหมู่ "${del?.name}"?`} onYes={remove} onNo={() => setDel(null)} />
    </div>
  )
}
