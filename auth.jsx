import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [favs, setFavs] = useState(new Set())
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
  useEffect(() => {
    if (!supabase || !user) return setFavs(new Set())
    supabase.from('favorites').select('property_id').eq('user_id', user.id)
      .then(({ data }) => setFavs(new Set((data || []).map((r) => r.property_id))))
  }, [user])
  async function toggleFav(id) {
    const has = favs.has(id)
    const { error } = has ? await supabase.from('favorites').delete().eq('user_id', user.id).eq('property_id', id)
      : await supabase.from('favorites').insert({ user_id: user.id, property_id: id })
    if (error) return { error }
    const n = new Set(favs); has ? n.delete(id) : n.add(id); setFavs(n)
    return { added: !has }
  }
  const value = { user, profile, loading, favs, toggleFav, isAdmin: profile?.role === 'admin',
    signOut: () => supabase.auth.signOut() }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
