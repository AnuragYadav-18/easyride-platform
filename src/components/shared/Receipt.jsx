import { Printer, X } from 'lucide-react'
import { BRAND } from '../../constants'

const fmt = (value) => Number(value || 0).toLocaleString('en-IN')

const resolveTotal = (booking) => {
  if (booking.total != null && booking.total > 0) return booking.total
  if (booking.fare != null && booking.fare > 0) return booking.fare

  const parts = Number(booking.base || 0)
    + Number(booking.chauffeurF || 0)
    + Number(booking.airportF || 0)
    - Number(booking.discount || 0)
    + Number(booking.gst || 0)

  return parts > 0 ? parts : 0
}

function DetailRow({ label, value, highlight = false, truncate = false }) {
  return (
    <div className="flex justify-between items-center gap-2 text-[10px]">
      <span className="text-slate-500 dark:text-slate-400 font-semibold shrink-0">{label}</span>
      <span
        className={`font-bold text-right leading-tight min-w-0 ${
          truncate ? 'truncate max-w-[65%]' : ''
        } ${highlight ? 'text-green-600' : 'text-slate-800 dark:text-slate-200'}`}
        title={truncate ? value : undefined}
      >
        {value}
      </span>
    </div>
  )
}

export default function Receipt({ booking, onClose }) {
  const createdAt = new Date(booking.createdAt || Date.now())
  const date = createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
  const time = createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  const total = resolveTotal(booking)

  const rows = [
    booking.category && ['Category', booking.category],
    booking.vehicle && ['Vehicle', booking.vehicle],
    booking.from && ['From', booking.from],
    booking.to && ['To', booking.to],
    booking.pickupLocation && ['Pickup', booking.pickupLocation],
    booking.dropLocation && ['Drop', booking.dropLocation],
    booking.pickupDate && ['Dates', `${booking.pickupDate} -> ${booking.returnDate} (${booking.days}d)`],
    booking.distanceKm && ['Distance', `${booking.distanceKm} km | ${booking.durationMin} min`],
    booking.driver && ['Driver', booking.driver],
  ].filter(Boolean)

  const print = () => {
    const popup = window.open('', '_blank', 'width=480,height=650')
    if (!popup) {
      console.warn('Receipt print popup was blocked by the browser.')
      return
    }

    popup.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Receipt - ${booking.id}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', sans-serif; padding: 24px; max-width: 420px; margin: auto; font-size: 13px; color: #111; }
    .top { display: flex; justify-content: space-between; border-bottom: 2px solid #2563EB; padding-bottom: 12px; margin-bottom: 14px; }
    .brand { font-size: 18px; font-weight: 800; color: #2563EB; }
    .sub { font-size: 10px; color: #888; }
    .row { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #f3f4f6; font-size: 12px; gap: 12px; }
    .lbl { color: #666; }
    .val { font-weight: 500; text-align: right; max-width: 55%; }
    .sec { margin-bottom: 12px; }
    .st { font-size: 10px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: .5px; margin-bottom: 6px; }
    .total { display: flex; justify-content: space-between; padding: 8px 0; border-top: 2px solid #111; font-weight: 700; font-size: 14px; }
    .amt { color: #2563EB; font-size: 16px; }
    .foot { border-top: 1px solid #e5e7eb; padding-top: 10px; font-size: 10px; color: #888; text-align: center; line-height: 1.8; }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">EasyRide</div>
      <div class="sub">${BRAND.tagline}</div>
    </div>
    <div style="text-align:right">
      <div style="font-size:10px;color:#888">RECEIPT</div>
      <div style="font-weight:700">${booking.id}</div>
    </div>
  </div>

  <div class="sec">
    <div class="row"><span class="lbl">Date</span><span class="val">${date} | ${time}</span></div>
    ${booking.customerName ? `<div class="row"><span class="lbl">Customer</span><span class="val">${booking.customerName}</span></div>` : ''}
    ${booking.phone ? `<div class="row"><span class="lbl">Mobile</span><span class="val">+91 ${booking.phone}</span></div>` : ''}
    ${booking.email ? `<div class="row"><span class="lbl">Email</span><span class="val">${booking.email}</span></div>` : ''}
  </div>

  <div class="sec">
    <div class="st">Trip Details</div>
    ${booking.category ? `<div class="row"><span class="lbl">Category</span><span class="val">${booking.category}</span></div>` : ''}
    ${booking.vehicle ? `<div class="row"><span class="lbl">Vehicle</span><span class="val">${booking.vehicle}</span></div>` : ''}
    ${booking.from ? `<div class="row"><span class="lbl">From</span><span class="val">${booking.from}</span></div>` : ''}
    ${booking.to ? `<div class="row"><span class="lbl">To</span><span class="val">${booking.to}</span></div>` : ''}
    ${booking.pickupLocation ? `<div class="row"><span class="lbl">Pickup</span><span class="val">${booking.pickupLocation}</span></div>` : ''}
    ${booking.dropLocation ? `<div class="row"><span class="lbl">Drop</span><span class="val">${booking.dropLocation}</span></div>` : ''}
    ${booking.pickupDate ? `<div class="row"><span class="lbl">Dates</span><span class="val">${booking.pickupDate} -> ${booking.returnDate} (${booking.days}d)</span></div>` : ''}
    ${booking.distanceKm ? `<div class="row"><span class="lbl">Distance</span><span class="val">${booking.distanceKm} km | ${booking.durationMin} min</span></div>` : ''}
    ${booking.driver ? `<div class="row"><span class="lbl">Driver</span><span class="val">${booking.driver}</span></div>` : ''}
  </div>

  <div class="sec">
    <div class="st">Fare</div>
    ${booking.base > 0 ? `<div class="row"><span class="lbl">Base</span><span class="val">Rs. ${fmt(booking.base)}</span></div>` : ''}
    ${booking.chauffeurF > 0 ? `<div class="row"><span class="lbl">Chauffeur</span><span class="val">Rs. ${fmt(booking.chauffeurF)}</span></div>` : ''}
    ${booking.airportF > 0 ? `<div class="row"><span class="lbl">Airport</span><span class="val">Rs. ${fmt(booking.airportF)}</span></div>` : ''}
    ${booking.discount > 0 ? `<div class="row"><span class="lbl">Discount</span><span class="val" style="color:#16a34a">-Rs. ${fmt(booking.discount)}</span></div>` : ''}
    ${booking.gst > 0 ? `<div class="row"><span class="lbl">GST (18%)</span><span class="val">Rs. ${fmt(booking.gst)}</span></div>` : ''}
    <div class="total"><span>Total</span><span class="amt">Rs. ${fmt(total)}</span></div>
  </div>

  <div class="foot">
    <strong>EasyRide Technologies Pvt. Ltd.</strong><br/>
    ${BRAND.address}<br/>
    ${BRAND.phone} | ${BRAND.email}<br/>
    GST: ${BRAND.gst}
  </div>
</body>
</html>`)
    popup.document.close()
    popup.focus()
    setTimeout(() => popup.print(), 300)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] px-4 py-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-[360px] shadow-2xl animate-fade-up my-auto border border-slate-100 dark:border-slate-800">
        <div className="bg-accent px-4 py-3 rounded-t-2xl flex items-center justify-between">
          <div>
            <p className="font-heading font-bold text-white text-[13px] leading-tight">EasyRide Booking</p>
            <p className="text-blue-200 text-[10px] font-medium leading-tight">Digital Receipt</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white bg-black/10 hover:bg-black/20 p-1.5 rounded-full transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">Booking ID</p>
              <p className="font-mono font-bold text-slate-800 dark:text-slate-100 text-xs">{booking.id}</p>
            </div>
            <div className="text-right">
              <span className={`px-2 py-1 rounded border text-[9px] uppercase font-bold tracking-widest ${
                booking.status === 'Cancelled'
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : booking.status === 'Completed'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-blue-50 border-blue-200 text-accent'
              }`}>
                {booking.status || 'Confirmed'}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 rounded-xl p-3">
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 mb-2.5 pb-2.5 border-b border-slate-200 dark:border-slate-700">
              <div className="space-y-0.5">
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">Date</p>
                <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{date}</p>
              </div>
              <div className="space-y-0.5 text-right">
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">Time</p>
                <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{time}</p>
              </div>
              {booking.customerName && (
                <div className="col-span-2 space-y-0.5 mt-1">
                  <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">Customer</p>
                  <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                    {booking.customerName}
                    {booking.phone ? ` | +91 ${booking.phone}` : ''}
                  </p>
                </div>
              )}
            </div>

            {rows.length > 0 && (
              <div className="mb-2.5 pb-2.5 border-b border-slate-200 dark:border-slate-700 space-y-1.5">
                {rows.map(([label, value]) => (
                  <DetailRow
                    key={label}
                    label={label}
                    value={value}
                    truncate={label === 'Pickup' || label === 'Drop' || label === 'From' || label === 'To'}
                  />
                ))}
              </div>
            )}

            <div className="space-y-1">
              {booking.base > 0 && <DetailRow label="Base Fare" value={`Rs. ${fmt(booking.base)}`} />}
              {booking.chauffeurF > 0 && <DetailRow label="Chauffeur" value={`Rs. ${fmt(booking.chauffeurF)}`} />}
              {booking.airportF > 0 && <DetailRow label="Airport" value={`Rs. ${fmt(booking.airportF)}`} />}
              {booking.discount > 0 && <DetailRow label="Discount" value={`-Rs. ${fmt(booking.discount)}`} highlight />}
              {booking.gst > 0 && <DetailRow label="GST (18%)" value={`Rs. ${fmt(booking.gst)}`} />}
            </div>

            <div className="flex justify-between items-center mt-2.5 pt-2.5 border-t border-dashed border-slate-300 dark:border-slate-600">
              <span className="font-bold text-[11px] text-slate-900 dark:text-slate-100 uppercase tracking-widest">Total</span>
              <span className="font-bold text-lg text-accent leading-none">Rs. {fmt(total)}</span>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={print}
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex-[0.8] flex items-center justify-center gap-1.5 transition text-[10px] font-bold shadow-sm uppercase tracking-wider"
            >
              <Printer size={13} />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 flex-[1] flex items-center justify-center transition text-[10px] font-bold shadow-md uppercase tracking-wider"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
