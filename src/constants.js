export const BRAND = {
  name: 'EasyRide',
  tagline: 'Reliable Rides & Car Rentals Across India',
  phone: '+91 80 6789 0123',
  phoneEmergency: '+91 80 6789 0999',
  email: 'support@easyride.in',
  address: '45, 2nd Floor, Indiranagar, Bangalore - 560038, Karnataka',
  gst: '29AABCE1234E1Z5',
  cin: 'U49200KA2019PTC123456',
  foundedYear: '2019',
  cityCount: '50+',
  driverCount: '8,000+',
  rideCount: '1.2L+',
  rating: '4.6',
  cities: ['Bangalore', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Goa', 'Ahmedabad', 'Jaipur'],
  socialLinks: { facebook: '#', twitter: '#', instagram: '#' },
}

export const PROMO_CODES = {
  SAVE10: { value: 10, type: 'percent', desc: '10% off on rentals' },
  FIRST50: { value: 50, type: 'flat', desc: 'Rs. 50 off first rental' },
  RIDE100: { value: 100, type: 'flat', desc: 'Rs. 100 off on bookings' },
  WELCOME: { value: 15, type: 'percent', desc: '15% welcome discount' },
}

export const DRIVERS = [
  { name: 'Rajesh Kumar', plate: 'KA05 MX 7823', rating: 4.8, phone: '9876543210', vehicle: 'Maruti Dzire Silver' },
  { name: 'Suresh Pillai', plate: 'KA01 AB 1234', rating: 4.7, phone: '9876543211', vehicle: 'Honda City White' },
  { name: 'Arun Murthy', plate: 'KA04 CD 5678', rating: 4.9, phone: '9876543212', vehicle: 'Hyundai Creta Grey' },
  { name: 'Vikram Singh', plate: 'KA02 EF 9012', rating: 4.6, phone: '9876543213', vehicle: 'Toyota Innova Black' },
  { name: 'Mahesh Reddy', plate: 'KA03 GH 3456', rating: 4.8, phone: '9876543214', vehicle: 'Maruti Ertiga White' },
  { name: 'Pradeep Naik', plate: 'MH04 AB 5566', rating: 4.7, phone: '9876543215', vehicle: 'Kia Seltos Blue' },
  { name: 'Santosh Rao', plate: 'KA09 PQ 2234', rating: 4.9, phone: '9876543216', vehicle: 'Toyota Camry Black' },
  { name: 'Deepak Verma', plate: 'DL01 YZ 8891', rating: 4.6, phone: '9876543217', vehicle: 'Honda Amaze White' },
  { name: 'Ravi Shankar', plate: 'TN22 BH 4412', rating: 4.8, phone: '9876543218', vehicle: 'Hyundai i20 Red' },
  { name: 'Anand Kumaran', plate: 'KA12 LM 7745', rating: 4.7, phone: '9876543219', vehicle: 'Tata Nexon Blue' },
]

export const RIDE_CATEGORIES = {
  mini: { label: 'Mini', icon: '🚗', base: 50, perKm: 12, capacity: 4 },
  sedan: { label: 'Sedan', icon: '🚘', base: 80, perKm: 15, capacity: 4 },
  suv: { label: 'SUV', icon: '🚙', base: 120, perKm: 20, capacity: 6 },
  premium: { label: 'Premium', icon: '🏎️', base: 300, perKm: 40, capacity: 4 },
}
