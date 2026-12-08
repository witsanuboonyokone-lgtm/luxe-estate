import { Loader2 } from 'lucide-react'
export const Spinner = () => <div className="flex justify-center py-16 text-navy-700"><Loader2 className="animate-spin" size={32} /></div>
export const Empty = ({ text = 'ไม่พบข้อมูล' }) => <div className="text-center py-16 text-gray-500">{text}</div>
export const ErrorBox = ({ text }) => <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-4 my-4">เกิดข้อผิดพลาด: {text}</div>
export function Confirm({ open, text, onYes, onNo }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl p-6 max-w-sm w-full">
        <p className="mb-6">{text}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onNo} className="px-4 py-2 rounded-lg border">ยกเลิก</button>
          <button onClick={onYes} className="px-4 py-2 rounded-lg bg-red-600 text-white">ยืนยัน</button>
        </div>
      </div>
    </div>
  )
}
export const btn = 'px-4 py-2 rounded-lg bg-navy-800 text-white hover:bg-navy-700 disabled:opacity-50'
export const input = 'w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-700'
