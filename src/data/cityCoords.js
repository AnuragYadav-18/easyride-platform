// Approximate lat/lng for major Indian cities — used to centre the map
export const CITY_COORDS = {
  // Karnataka
  Bangalore:   { lat: 12.9716,  lng: 77.5946 },
  Mysore:      { lat: 12.2958,  lng: 76.6394 },
  Hubli:       { lat: 15.3647,  lng: 75.1240 },
  Mangalore:   { lat: 12.8698,  lng: 74.8430 },
  Belgaum:     { lat: 15.8497,  lng: 74.4977 },

  // Maharashtra
  Mumbai:      { lat: 19.0760,  lng: 72.8777 },
  Pune:        { lat: 18.5204,  lng: 73.8567 },
  Nagpur:      { lat: 21.1458,  lng: 79.0882 },
  Nashik:      { lat: 19.9975,  lng: 73.7898 },
  Thane:       { lat: 19.2183,  lng: 72.9781 },

  // Delhi NCR
  'New Delhi':  { lat: 28.6139, lng: 77.2090 },
  Dwarka:       { lat: 28.5921, lng: 77.0460 },
  Rohini:       { lat: 28.7450, lng: 77.1020 },

  // Telangana
  Hyderabad:   { lat: 17.3850,  lng: 78.4867 },
  Warangal:    { lat: 17.9784,  lng: 79.5941 },

  // Tamil Nadu
  Chennai:     { lat: 13.0827,  lng: 80.2707 },
  Coimbatore:  { lat: 11.0168,  lng: 76.9558 },
  Madurai:     { lat: 9.9252,   lng: 78.1198 },
  Salem:       { lat: 11.6643,  lng: 78.1460 },

  // West Bengal
  Kolkata:     { lat: 22.5726,  lng: 88.3639 },
  Howrah:      { lat: 22.5958,  lng: 88.2636 },

  // Gujarat
  Ahmedabad:   { lat: 23.0225,  lng: 72.5714 },
  Surat:       { lat: 21.1702,  lng: 72.8311 },
  Vadodara:    { lat: 22.3072,  lng: 73.1812 },
  Rajkot:      { lat: 22.3039,  lng: 70.8022 },

  // Rajasthan
  Jaipur:      { lat: 26.9124,  lng: 75.7873 },
  Jodhpur:     { lat: 26.2389,  lng: 73.0243 },
  Udaipur:     { lat: 24.5854,  lng: 73.7125 },

  // Kerala
  Kochi:               { lat: 9.9312,  lng: 76.2673 },
  Thiruvananthapuram:  { lat: 8.5241,  lng: 76.9366 },
  Kozhikode:           { lat: 11.2588, lng: 75.7804 },

  // Uttar Pradesh
  Lucknow:     { lat: 26.8467,  lng: 80.9462 },
  Kanpur:      { lat: 26.4499,  lng: 80.3319 },
  Agra:        { lat: 27.1767,  lng: 78.0081 },
  Varanasi:    { lat: 25.3176,  lng: 82.9739 },
  Noida:       { lat: 28.5355,  lng: 77.3910 },
  Ghaziabad:   { lat: 28.6692,  lng: 77.4538 },

  // Haryana
  Gurugram:    { lat: 28.4595,  lng: 77.0266 },
  Faridabad:   { lat: 28.4089,  lng: 77.3178 },

  // Madhya Pradesh
  Bhopal:      { lat: 23.2599,  lng: 77.4126 },
  Indore:      { lat: 22.7196,  lng: 75.8577 },
  Jabalpur:    { lat: 23.1815,  lng: 79.9864 },

  // Punjab
  Chandigarh:  { lat: 30.7333,  lng: 76.7794 },
  Amritsar:    { lat: 31.6340,  lng: 74.8723 },
  Ludhiana:    { lat: 30.9010,  lng: 75.8573 },

  // Andhra Pradesh
  Visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  Vijayawada:    { lat: 16.5062, lng: 80.6480 },

  // Bihar
  Patna:       { lat: 25.5941,  lng: 85.1376 },

  // Assam
  Guwahati:    { lat: 26.1445,  lng: 91.7362 },

  // Odisha
  Bhubaneswar: { lat: 20.2961,  lng: 85.8245 },

  // Goa
  Panaji:      { lat: 15.4909,  lng: 73.8278 },
  Margao:      { lat: 15.2736,  lng: 73.9570 },

  // Jharkhand
  Ranchi:      { lat: 23.3441,  lng: 85.3096 },

  // Uttarakhand
  Dehradun:    { lat: 30.3165,  lng: 78.0322 },
}

// Returns coords for a city, or India center as fallback
export function getCityCoords(city) {
  return CITY_COORDS[city] || { lat: 20.5937, lng: 78.9629 }
}
