import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'
import { btn, input } from '../components/UI'
export default function Login() {
  const nav = useNavigate(); const toast = useToast()
  const [mode, setMode] = useState('in'); const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ email: '', password: '', name: '' })
  async function submit(e) {
    e.preventDefault()
    if (f.password.length < 6) return toast('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร', 'error')
    setBusy(true)
    const { error } = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email: f.email, password: f.password })
      : await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.name } } })
    setBusy(false)
    if (error) return toast(error.message, 'error')
    toast(mode === 'in' ? 'เข้าสู่ระบบสำเร็จ' : 'สมัครสมาชิกสำเร็จ (หากเปิดยืนยันอีเมล โปรดตรวจอีเมล)')
    if (mode === 'in') nav('/')
  }
  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <form onSubmit={submit} className="bg-white rounded-xl shadow p-6 space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">{mode === 'in' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}</h1>
        {mode === 'up' && <input className={input} placeholder="ชื่อ-นามสกุล" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}
        <input className={input} type="email" required placeholder="อีเมล" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className={input} type="password" required placeholder="รหัสผ่าน" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <button className={btn + ' w-full'} disabled={busy}>{busy ? 'กำลังดำเนินการ...' : mode === 'in' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}</button>
        <button type="button" onClick={() => setMode(mode === 'in' ? 'up' : 'in')} className="text-sm text-navy-700 underline">{mode === 'in' ? 'ยังไม่มีบัญชี? สมัครสมาชิก' : 'มีบัญชีแล้ว? เข้าสู่ระบบ'}</button>
      </form>
    </div>
  )
}
