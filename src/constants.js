export const BRAND = {
  name: 'EasyRide',
  tagline: 'Reliable Rides & Car Rentals Across India',
  phone: '+91 80 6789 0123',
  phoneEmergency: '+91 80 6789 0999',
  email: 'support@easyride.in',
  address: '45, 2nd Floor, Indiranagar, Bangalore — 560038, Karnataka',
  gst: '29AABCE1234E1Z5',
  cin: 'U49200KA2019PTC123456',
  foundedYear: '2019',
  cityCount: '50+', driverCount: '8,000+', rideCount: '1.2L+', rating: '4.6',
  cities: ['Bangalore','Mumbai','Delhi NCR','Hyderabad','Chennai','Pune','Kolkata','Goa','Ahmedabad','Jaipur'],
  socialLinks: { facebook:'#', twitter:'#', instagram:'#' },
}

export const PROMO_CODES = {
  SAVE10:   { value: 10,  type: 'percent', desc: '10% off on rentals' },
  FIRST50:  { value: 50,  type: 'flat',    desc: '₹50 off first rental' },
  RIDE100:  { value: 100, type: 'flat',    desc: '₹100 off on bookings' },
  WELCOME:  { value: 15,  type: 'percent', desc: '15% welcome discount' },
}

export const DRIVERS = [
  { name:'Rajesh Kumar',   plate:'KA05 MX 7823', rating:4.8, phone:'9876543210', vehicle:'Maruti Dzire Silver' },
  { name:'Suresh Pillai',  plate:'KA01 AB 1234', rating:4.7, phone:'9876543211', vehicle:'Honda City White' },
  { name:'Arun Murthy',    plate:'KA04 CD 5678', rating:4.9, phone:'9876543212', vehicle:'Hyundai Creta Grey' },
  { name:'Vikram Singh',   plate:'KA02 EF 9012', rating:4.6, phone:'9876543213', vehicle:'Toyota Innova Black' },
  { name:'Mahesh Reddy',   plate:'KA03 GH 3456', rating:4.8, phone:'9876543214', vehicle:'Maruti Ertiga White' },
  { name:'Pradeep Naik',   plate:'MH04 AB 5566', rating:4.7, phone:'9876543215', vehicle:'Kia Seltos Blue' },
  { name:'Santosh Rao',    plate:'KA09 PQ 2234', rating:4.9, phone:'9876543216', vehicle:'Toyota Camry Black' },
  { name:'Deepak Verma',   plate:'DL01 YZ 8891', rating:4.6, phone:'9876543217', vehicle:'Honda Amaze White' },
  { name:'Ravi Shankar',   plate:'TN22 BH 4412', rating:4.8, phone:'9876543218', vehicle:'Hyundai i20 Red' },
  { name:'Anand Kumaran',  plate:'KA12 LM 7745', rating:4.7, phone:'9876543219', vehicle:'Tata Nexon Blue' },
]

export const RIDE_CATEGORIES = {
  mini:    { label:'Mini',    icon:'🚗', base:50,  perKm:12, capacity:4 },
  sedan:   { label:'Sedan',   icon:'🚙', base:80,  perKm:15, capacity:4 },
  suv:     { label:'SUV',     icon:'🚐', base:120, perKm:20, capacity:6 },
  premium: { label:'Premium', icon:'🏎', base:300, perKm:40, capacity:4 },
}

export const VEHICLES = [
  { id:1, name:'Maruti Dzire', category:'Sedan', fuel:'Petrol', seats:5, transmission:'Manual', rating:4.5, reviews:234, pricePerDay:1200, pricePerHour:150, available:true, badge:'Popular', image:'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80', features:['AC','Bluetooth','USB Charging'] },
  { id:2, name:'Hyundai Creta', category:'SUV', fuel:'Diesel', seats:5, transmission:'Manual', rating:4.7, reviews:189, pricePerDay:2200, pricePerHour:280, available:true, badge:'Top Rated', image:'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80', features:['AC','Sunroof','ADAS','Rear Camera'] },
  { id:3, name:'Toyota Innova', category:'MPV', fuel:'Diesel', seats:7, transmission:'Manual', rating:4.8, reviews:312, pricePerDay:2800, pricePerHour:350, available:true, badge:'Family Pick', image:'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80', features:['AC','7 Seats','Large Boot'] },
  { id:4, name:'Honda City', category:'Sedan', fuel:'Petrol', seats:5, transmission:'Automatic', rating:4.6, reviews:156, pricePerDay:1500, pricePerHour:190, available:true, badge:null, image:'https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=600&q=80', features:['AC','Automatic','Bluetooth'] },
  { id:5, name:'Mahindra Thar', category:'SUV', fuel:'Diesel', seats:4, transmission:'Manual', rating:4.9, reviews:98, pricePerDay:3500, pricePerHour:450, available:true, badge:'Adventure', image:'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&q=80', features:['4WD','AC','Off-road'] },
  { id:6, name:'Kia Seltos', category:'SUV', fuel:'Petrol', seats:5, transmission:'Automatic', rating:4.7, reviews:201, pricePerDay:2400, pricePerHour:300, available:true, badge:null, image:'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&q=80', features:['AC','Panoramic Roof','ADAS'] },
]
