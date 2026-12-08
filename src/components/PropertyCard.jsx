import { Link } from 'react-router-dom'
import { BedDouble, Bath, Ruler, MapPin } from 'lucide-react'
import { money, typeLabel, firstImage } from '../lib/format'
export default function PropertyCard({ p }) {
  const img = firstImage(p)
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] bg-gray-200">
        {img ? <img src={img} alt={p.title} loading="lazy" className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">ไม่มีรูปภาพ</div>}
        <span className="absolute top-3 left-3 bg-navy-900 text-white text-xs px-2 py-1 rounded">{typeLabel(p.listing_type)}</span>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-semibold line-clamp-1">{p.title}</h3>
        <div className="text-navy-800 text-xl font-bold">{money(p.price)}{p.listing_type === 'rent' && <span className="text-sm font-normal">/เดือน</span>}</div>
        <div className="text-sm text-gray-500 flex items-center gap-1"><MapPin size={14} />{[p.district, p.province].filter(Boolean).join(', ')}</div>
        <div className="flex gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1"><BedDouble size={14} />{p.bedrooms}</span>
          <span className="flex items-center gap-1"><Bath size={14} />{p.bathrooms}</span>
          <span className="flex items-center gap-1"><Ruler size={14} />{p.usable_area || '-'} ตร.ม.</span>
        </div>
        <Link to={`/properties/${p.id}`} className="mt-auto text-center border border-navy-800 text-navy-800 rounded-lg py-2 hover:bg-navy-800 hover:text-white transition">ดูรายละเอียด</Link>
      </div>
    </div>
  )
}
