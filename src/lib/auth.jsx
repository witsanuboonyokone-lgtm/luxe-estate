import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  async function loadProfile(u) {
    if (!u) return setProfile(null)
    const { data } = await supabase.from('profiles').select('*').eq('id', u.id).single()
    setProfile(data)
  }
  useEffect(() => {
    if (!supabase) return setLoading(false)
    supabase.auth.getSession().then(async ({ data }) => {
      setUser(data.session?.user ?? null); await loadProfile(data.session?.user); setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user ?? null); setTimeout(() => loadProfile(s?.user), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [])
  const value = { user, profile, loading, isAdmin: profile?.role === 'admin',
    signOut: () => supabase.auth.signOut() }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
