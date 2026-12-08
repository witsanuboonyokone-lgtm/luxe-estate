import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useToast } from '../components/Toast'
import { Spinner, ErrorBox } from '../components/UI'
export default function AdminUsers() {
  const { user } = useAuth(); const toast = useToast()
  const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const load = () => supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (error) setError(error.message); setRows(data || []); setLoading(false) })
  useEffect(() => { load() }, [])
  async function setRole(id, role) {
    if (id === user.id) return toast('ไม่สามารถเปลี่ยนสิทธิ์ของตัวเองได้', 'error')
    const { error } = await supabase.from('profiles').update({ role }).eq('id', id)
    if (error) return toast(error.message, 'error'); toast('เปลี่ยนสิทธิ์แล้ว'); load()
  }
  if (loading) return <Spinner />
  if (error) return <ErrorBox text={error} />
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-x-auto"><table className="w-full text-sm">
      <thead className="bg-gray-100 text-left"><tr><th className="p-3">ชื่อ</th><th>โทร</th><th>สร้างเมื่อ</th><th>สิทธิ์</th></tr></thead>
      <tbody>{rows.map((r) => (<tr key={r.id} className="border-t"><td className="p-3">{r.full_name || '-'}</td><td>{r.phone || '-'}</td><td>{new Date(r.created_at).toLocaleDateString('th-TH')}</td>
        <td><select value={r.role} onChange={(e) => setRole(r.id, e.target.value)} className="border rounded px-2 py-1"><option value="user">user</option><option value="admin">admin</option></select></td></tr>))}</tbody></table></div>
  )
}
