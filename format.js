export const money = (n) => '฿' + Number(n || 0).toLocaleString('th-TH')
export const typeLabel = (t) => (t === 'rent' ? 'เช่า' : 'ขาย')
export const clean = (s) => String(s || '').replace(/[,()%]/g, ' ').trim()
export const firstImage = (p) =>
  [...(p.property_images || [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.url
export const shortPrice = (n) => {
  n = Number(n || 0)
  return n >= 1e6 ? `${+(n / 1e6).toFixed(2)} ลบ.` : n.toLocaleString('th-TH') + ' บาท'
}
export const longPrice = (n) => {
  n = Number(n || 0)
  return n >= 1e6 ? `${(n / 1e6).toFixed(2)} ล้านบาท` : n.toLocaleString('th-TH') + ' บาท'
}
