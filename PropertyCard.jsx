import { Link } from 'react-router-dom'
import { BedDouble, Bath, Car, Ruler, MapPin } from 'lucide-react'
import { longPrice, firstImage } from '../lib/format'
import FavButton from './FavButton'
const Stat = ({ icon, children }) => <span className="flex items-center gap-1.5">{icon}{children}</span>
export default function PropertyCard({ p }) {
  const img = firstImage(p)
  const landOnly = !p.bedrooms && !p.bathrooms
  return (
    <div className="relative bg-white rounded-xl shadow-sm hover:shadow-lg transition overflow-hidden border border-gray-100">
      <Link to={`/properties/${p.id}`} className="block">
        <div className="relative aspect-[4/3] bg-gray-200">
          {img ? <img src={img} alt={p.title} loading="lazy" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">ไม่มีรูปภาพ</div>}
          <span className={`absolute top-3 left-3 text-white text-xs font-medium px-3 py-1 rounded-full ${p.is_featured ? 'bg-navy-800' : p.listing_type === 'rent' ? 'bg-emerald-600' : 'bg-orange-500'}`}>
            {p.is_featured ? 'แนะนำ' : p.listing_type === 'rent' ? 'เช่า' : 'ขาย'}</span>
        </div>
        <div className="p-4 space-y-1.5">
          <h3 className="font-semibold line-clamp-1">{p.title}</h3>
          <div className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={13} />{[p.district, p.province].filter(Boolean).join(', ')}</div>
          <div className="text-navy-800 text-xl font-bold">{longPrice(p.price)}{p.listing_type === 'rent' && <span className="text-sm font-normal">/เดือน</span>}</div>
          <div className="flex gap-4 text-xs text-gray-600 pt-2 border-t mt-2">
            {landOnly ? <Stat icon={<Ruler size={15} />}>{p.land_area || p.usable_area || '-'} ตร.ว.</Stat> : <>
              <Stat icon={<BedDouble size={15} />}>{p.bedrooms} ห้องนอน</Stat>
              <Stat icon={<Bath size={15} />}>{p.bathrooms} ห้องน้ำ</Stat>
              <Stat icon={<Car size={15} />}>{p.parking || 0} ที่จอดรถ</Stat></>}
          </div>
        </div>
      </Link>
      <FavButton id={p.id} />
    </div>
  )
}
