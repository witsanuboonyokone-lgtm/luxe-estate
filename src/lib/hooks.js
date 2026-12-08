import { useEffect, useState } from 'react'
import { supabase } from './supabase'
export function useCategories() {
  const [cats, setCats] = useState([])
  useEffect(() => { supabase?.from('property_categories').select('*').order('name').then(({ data }) => setCats(data || [])) }, [])
  return cats
}
