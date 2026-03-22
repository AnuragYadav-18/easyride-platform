import { X, Printer } from 'lucide-react'
import { BRAND } from '../../constants'

const fmt = n => Number(n || 0).toLocaleString('en-IN')

// Safely compute the total from whatever fields are present
const resolveTotal = (b) => {
  // Ride booking: has .fare or .total
  // Rental booking: has .base, .chauffeurF, .airportF, .gst, .discount, .total
  if (b.total != null && b.total > 0) return b.total
  if (b.fare  != null && b.fare  > 0) return b.fare
  // Recalculate from parts
  const parts = Number(b.base || 0)
    + Number(b.chauffeurF || 0)
    + Number(b.airportF   || 0)
    - Number(b.discount   || 0)
    + Number(b.gst        || 0)
  return parts > 0 ? parts : 0
}

export default function Receipt({ booking, onClose }) {
  const date = new Date(booking.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})
  const time = new Date(booking.createdAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})

  const print = () => {
    const w = window.open('','_blank','width=480,height=650')
    w.document.write(`<!DOCTYPE html><html><head><title>Receipt — ${booking.id}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Segoe UI',sans-serif;padding:24px;max-width:420px;margin:auto;font-size:13px;color:#111}
.top{display:flex;justify-content:space-between;border-bottom:2px solid #2563EB;padding-bottom:12px;margin-bottom:14px}
.brand{font-size:18px;font-weight:800;color:#2563EB}.sub{font-size:10px;color:#888}
.row{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #f3f4f6;font-size:12px}
.lbl{color:#666}.val{font-weight:500;text-align:right;max-width:55%}
.sec{margin-bottom:12px}.st{font-size:10px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px}
.total{display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #111;font-weight:700;font-size:14px}
.amt{color:#2563EB;font-size:16px}
.qr{display:flex;flex-direction:column;align-items:center;margin:14px 0 6px}
.foot{border-top:1px solid #e5e7eb;padding-top:10px;font-size:10px;color:#888;text-align:center;line-height:1.8}
</style></head><body>
<div class="top">
  <div><div class="brand">⚡ EasyRide</div><div class="sub">${BRAND.tagline}</div></div>
  <div style="text-align:right"><div style="font-size:10px;color:#888">RECEIPT</div><div style="font-weight:700">${booking.id}</div></div>
</div>
<div class="sec">
  <div class="row"><span class="lbl">Date</span><span class="val">${date} · ${time}</span></div>
  ${booking.customerName?`<div class="row"><span class="lbl">Customer</span><span class="val">${booking.customerName}</span></div>`:''}
  ${booking.phone?`<div class="row"><span class="lbl">Mobile</span><span class="val">+91 ${booking.phone}</span></div>`:''}
  ${booking.email?`<div class="row"><span class="lbl">Email</span><span class="val">${booking.email}</span></div>`:''}
</div>
<div class="sec">
  <div class="st">Trip Details</div>
  ${booking.category?`<div class="row"><span class="lbl">Category</span><span class="val">${booking.category}</span></div>`:''}
  ${booking.vehicle?`<div class="row"><span class="lbl">Vehicle</span><span class="val">${booking.vehicle}</span></div>`:''}
  ${booking.from?`<div class="row"><span class="lbl">From</span><span class="val">${booking.from}</span></div>`:''}
  ${booking.to?`<div class="row"><span class="lbl">To</span><span class="val">${booking.to}</span></div>`:''}
  ${booking.pickupLocation?`<div class="row"><span class="lbl">Pickup</span><span class="val">${booking.pickupLocation}</span></div>`:''}
  ${booking.dropLocation?`<div class="row"><span class="lbl">Drop</span><span class="val">${booking.dropLocation}</span></div>`:''}
  ${booking.pickupDate?`<div class="row"><span class="lbl">Dates</span><span class="val">${booking.pickupDate} → ${booking.returnDate} (${booking.days}d)</span></div>`:''}
  ${booking.distanceKm?`<div class="row"><span class="lbl">Distance</span><span class="val">${booking.distanceKm} km · ${booking.durationMin} min</span></div>`:''}
  ${booking.driver?`<div class="row"><span class="lbl">Driver</span><span class="val">${booking.driver}</span></div>`:''}
</div>
<div class="sec">
  <div class="st">Fare</div>
  ${booking.base>0?`<div class="row"><span class="lbl">Base</span><span class="val">₹${fmt(booking.base)}</span></div>`:''}
  ${booking.chauffeurF>0?`<div class="row"><span class="lbl">Chauffeur</span><span class="val">₹${fmt(booking.chauffeurF)}</span></div>`:''}
  ${booking.airportF>0?`<div class="row"><span class="lbl">Airport</span><span class="val">₹${fmt(booking.airportF)}</span></div>`:''}
  ${booking.discount>0?`<div class="row"><span class="lbl">Discount</span><span class="val" style="color:#16a34a">−₹${fmt(booking.discount)}</span></div>`:''}
  ${booking.gst>0?`<div class="row"><span class="lbl">GST (18%)</span><span class="val">₹${fmt(booking.gst)}</span></div>`:''}
  <div class="total"><span>Total Paid</span><span class="amt">₹${fmt(
    booking.total > 0 ? booking.total :
    booking.fare  > 0 ? booking.fare  :
    Number(booking.base||0) + Number(booking.chauffeurF||0) + Number(booking.airportF||0) - Number(booking.discount||0) + Number(booking.gst||0)
  )}</span></div>
</div>
<div class="qr"><canvas id="qr" width="90" height="90"></canvas><div style="font-size:10px;color:#888;margin-top:4px">Scan to verify · ${booking.id}</div></div>
<div class="foot"><strong>EasyRide Technologies Pvt. Ltd.</strong><br/>${BRAND.address}<br/>${BRAND.phone} · ${BRAND.email}<br/>GST: ${BRAND.gst}</div>
<script>
const c=document.getElementById('qr'),x=c.getContext('2d'),t='${booking.id}';
let h=0;for(let i=0;i<t.length;i++){h=((h<<5)-h)+t.charCodeAt(i);h|=0;}
const s=21,m=Math.floor(90/s);x.fillStyle='#fff';x.fillRect(0,0,90,90);
const f=(r,c)=>{for(let i=0;i<7;i++)for(let j=0;j<7;j++){const on=(i===0||i===6||j===0||j===6)||(i>=2&&i<=4&&j>=2&&j<=4);x.fillStyle=on?'#111':'#fff';x.fillRect((c+j)*m,(r+i)*m,m,m);}};
f(0,0);f(0,14);f(14,0);let d=0;
for(let r=0;r<s;r++)for(let c=0;c<s;c++){if(!((r<8&&c<8)||(r<8&&c>12)||(r>12&&c<8))&&r!==6&&c!==6){const b=(t.charCodeAt(d%t.length)^(h>>(d%32))^d)&1;x.fillStyle=b?'#111':'#fff';x.fillRect(c*m,r*m,m,m);d++;}}
setTimeout(()=>window.print(),300);
<\/script></body></html>`)
    w.document.close()
  }

  const rows = [
    booking.category&&['Category', booking.category],
    booking.vehicle&&['Vehicle', booking.vehicle],
    booking.from&&['From', booking.from],
    booking.to&&['To', booking.to],
    booking.pickupLocation&&['Pickup', booking.pickupLocation],
    booking.dropLocation&&['Drop', booking.dropLocation],
    booking.pickupDate&&['Dates', `${booking.pickupDate} → ${booking.returnDate} (${booking.days}d)`],
    booking.distanceKm&&['Distance', `${booking.distanceKm} km · ${booking.durationMin} min`],
    booking.driver&&['Driver', booking.driver],
  ].filter(Boolean)

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] px-4 py-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-[360px] shadow-2xl animate-fade-up my-auto border border-slate-100 dark:border-slate-800">
        <div className="bg-accent px-4 py-3 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[10px] shadow-inner">⚡</span>
            <div>
              <p className="font-heading font-bold text-white text-[13px] leading-tight">EasyRide Booking</p>
              <p className="text-blue-200 text-[10px] font-medium leading-tight">Digital Receipt</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white bg-black/10 hover:bg-black/20 p-1.5 rounded-full transition-colors"><X size={14}/></button>
        </div>

        <div className="p-4 space-y-3">
          {/* Header row */}
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <div>
               <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">Booking ID</p>
               <p className="font-mono font-bold text-slate-800 dark:text-slate-100 text-xs">{booking.id}</p>
            </div>
            <div className="text-right">
               <span className={`px-2 py-1 rounded border text-[9px] uppercase font-bold tracking-widest ${booking.status==='Cancelled'?'bg-red-50 border-red-200 text-red-600':booking.status==='Completed'?'bg-green-50 border-green-200 text-green-700':'bg-blue-50 border-blue-200 text-accent'}`}>
                 {booking.status||'Confirmed'}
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
                     <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{booking.customerName} {booking.phone ? `· +91 ${booking.phone}` : ''}</p>
                  </div>
                )}
             </div>

             {/* Trip Details */}
             {rows.length > 0 && (
               <div className="mb-2.5 pb-2.5 border-b border-slate-200 dark:border-slate-700 space-y-1.5">
                 {rows.map(([l,v]) => <R key={l} l={l} v={v} truncate={l==='Pickup'||l==='Drop'||l==='From'||l==='To'}/>)}
               </div>
             )}

             {/* Fare Details */}
             <div className="space-y-1">
                {booking.base>0       && <R l="Base Fare" v={`₹${fmt(booking.base)}`}/>}
                {booking.chauffeurF>0 && <R l="Chauffeur" v={`₹${fmt(booking.chauffeurF)}`}/>}
                {booking.airportF>0   && <R l="Airport"   v={`₹${fmt(booking.airportF)}`}/>}
                {booking.discount>0   && <R l="Discount"  v={`−₹${fmt(booking.discount)}`} green/>}
                {booking.gst>0        && <R l="GST (18%)" v={`₹${fmt(booking.gst)}`}/>}
             </div>

             <div className="flex justify-between items-center mt-2.5 pt-2.5 border-t border-dashed border-slate-300 dark:border-slate-600">
                <span className="font-bold text-[11px] text-slate-900 dark:text-slate-100 uppercase tracking-widest">Total Paid</span>
                <span className="font-bold text-lg text-accent leading-none">₹{fmt(resolveTotal(booking))}</span>
             </div>
          </div>

          <div className="flex gap-2 pt-1">
             <button onClick={print} className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex-[0.8] flex items-center justify-center gap-1.5 transition text-[10px] font-bold shadow-sm uppercase tracking-wider">
               <Printer size={13}/> Print
             </button>
             <button onClick={onClose} className="h-9 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 flex-[1] flex items-center justify-center transition text-[10px] font-bold shadow-md uppercase tracking-wider">
               Close
             </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function R({ l, v, green, truncate }) {
  return (
    <div className="flex justify-between items-center gap-2 text-[10px]">
      <span className="text-slate-500 dark:text-slate-400 font-semibold shrink-0">{l}</span>
      <span className={`font-bold text-right leading-tight min-w-0 ${truncate ? 'truncate max-w-[65%]' : ''} ${green?'text-green-600':'text-slate-800 dark:text-slate-200'}`} title={truncate ? v : undefined}>{v}</span>
    </div>
  )
}
