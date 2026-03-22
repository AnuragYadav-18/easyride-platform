import { RIDE_CATEGORIES } from '../constants'

export { RIDE_CATEGORIES }

export const getSurge = () => {
  const h = new Date().getHours()
  return (h >= 18 && h < 21) ? 1.3 : 1
}

export const calcAllFares = (km) => {
  const surge = getSurge()
  return Object.entries(RIDE_CATEGORIES).map(([key, cat]) => ({
    key, ...cat,
    fare: Math.round((cat.base + cat.perKm * km) * surge),
    surge,
  }))
}

export const CHAUFFEUR_RATE = 1500
export const AIRPORT_ADDON  = 800
export const GST_RATE       = 0.18

export const calcRentalFare = ({ pricePerDay, days, chauffeur, airport, promoDiscount = 0 }) => {
  const base      = pricePerDay * Math.max(days, 1)
  const chauffeurF = chauffeur ? CHAUFFEUR_RATE * Math.max(days, 1) : 0
  const airportF  = airport ? AIRPORT_ADDON : 0
  const subtotal  = base + chauffeurF + airportF   // ← subtotal BEFORE discount
  const discount  = promoDiscount
  const gst       = Math.round((subtotal - discount) * GST_RATE)
  const total     = subtotal - discount + gst
  return { base, chauffeurF, airportF, subtotal, discount, gst, total }
}
