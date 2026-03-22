// Local areas (neighbourhoods / landmarks) per city
// Used in the cascading State → City → District → Local Area picker

export const LOCAL_AREAS = {

  // ─── Karnataka ───────────────────────────────────────────────────────────
  Bangalore: [
    'Koramangala', 'Indiranagar', 'Whitefield', 'HSR Layout', 'BTM Layout',
    'Marathahalli', 'Electronic City', 'Jayanagar', 'JP Nagar', 'Bellandur',
    'Sarjapur Road', 'Bannerghatta Road', 'Hebbal', 'Yelahanka', 'Rajajinagar',
    'Malleswaram', 'Basavanagudi', 'RT Nagar', 'Kalyan Nagar', 'CV Raman Nagar',
    'Nagarbhavi', 'Vijayanagar', 'Domlur', 'HAL 2nd Stage', 'Old Airport Road',
    'MG Road', 'Brigade Road', 'UB City', 'Shivajinagar', 'Majestic',
    'Banashankari', 'Kanakapura Road', 'Tumkur Road', 'Mysore Road', 'Yeshwanthpur',
    'Peenya', 'Jalahalli', 'Devanahalli', 'KR Puram', 'Bommanahalli',
  ],
  Mysore: [
    'Gokulam', 'Jayalakshmipuram', 'Kuvempunagar', 'Vijayanagar', 'Nazarbad',
    'Lashkar Mohalla', 'Mandi Mohalla', 'Hebbal', 'Bogadi', 'Dattagalli',
    'Srirampura', 'Alanahalli', 'Udayagiri', 'Chamundipuram', 'Vontikoppal',
  ],
  Hubli: [
    'Deshpande Nagar', 'Vidyanagar', 'Keshwapur', 'Gokul Road', 'Navanagar',
    'Dharwad', 'Tarihal', 'Shirur Park', 'Hosur', 'Unkal',
  ],
  Mangalore: [
    'Hampankatta', 'Pandeshwar', 'Balmatta', 'Bejai', 'Kadri',
    'Mangaladevi', 'Bikarnakatte', 'Bajal', 'Kankanady', 'Urwa',
  ],

  // ─── Maharashtra ─────────────────────────────────────────────────────────
  Mumbai: [
    'Andheri', 'Bandra', 'Dadar', 'Borivali', 'Malad',
    'Goregaon', 'Kandivali', 'Santacruz', 'Vile Parle', 'Jogeshwari',
    'Powai', 'Kurla', 'Ghatkopar', 'Mulund', 'Thane',
    'Colaba', 'Fort', 'Churchgate', 'Marine Lines', 'Nariman Point',
    'Worli', 'Lower Parel', 'Parel', 'Chembur', 'Sion',
    'Dharavi', 'Matunga', 'Mahim', 'Byculla', 'Grant Road',
    'Juhu', 'Versova', 'Oshiwara', 'Lokhandwala', 'Mira Road',
    'Vasai', 'Virar', 'Navi Mumbai', 'Vashi', 'Kharghar',
  ],
  Pune: [
    'Kothrud', 'Hinjewadi', 'Baner', 'Aundh', 'Wakad',
    'Pimpri', 'Chinchwad', 'Viman Nagar', 'Hadapsar', 'Kharadi',
    'Koregaon Park', 'Camp', 'Deccan Gymkhana', 'Shivajinagar', 'MG Road',
    'Kalyani Nagar', 'Nagar Road', 'Yerawada', 'Wadgaon Sheri', 'Katraj',
    'Kondhwa', 'NIBM Road', 'Sinhagad Road', 'Warje', 'Karve Nagar',
    'Bavdhan', 'Sus Road', 'Pashan', 'Bopodi', 'Pimple Saudagar',
  ],
  Nagpur: [
    'Sitabuldi', 'Sadar', 'Dharampeth', 'Ramdaspeth', 'Civil Lines',
    'Bajaj Nagar', 'Trimurti Nagar', 'Khamla', 'Pratap Nagar', 'Hingna Road',
    'Katol Road', 'Amravati Road', 'Wardha Road', 'Mankapur', 'Itwari',
  ],

  // ─── Delhi NCR ───────────────────────────────────────────────────────────
  'New Delhi': [
    'Connaught Place', 'Karol Bagh', 'Paharganj', 'Chandni Chowk', 'Sadar Bazaar',
    'Lajpat Nagar', 'Defence Colony', 'Hauz Khas', 'Green Park', 'Safdarjung',
    'Vasant Kunj', 'Dwarka', 'Janakpuri', 'Pitampura', 'Rohini',
    'Preet Vihar', 'Laxmi Nagar', 'Shahdara', 'Mayur Vihar', 'Patparganj',
    'Noida Sector 18', 'Noida Sector 62', 'Greater Noida', 'Gurugram DLF',
    'Saket', 'Malviya Nagar', 'Greater Kailash', 'Nehru Place', 'Kalkaji',
  ],
  Dwarka: [
    'Dwarka Sector 1', 'Dwarka Sector 6', 'Dwarka Sector 10', 'Dwarka Sector 11',
    'Dwarka Sector 13', 'Dwarka Sector 18', 'Dwarka Sector 21', 'Palam',
    'Uttam Nagar', 'Vikaspuri', 'Janakpuri',
  ],
  Rohini: [
    'Rohini Sector 1', 'Rohini Sector 3', 'Rohini Sector 7', 'Rohini Sector 9',
    'Rohini Sector 11', 'Rohini Sector 15', 'Prashant Vihar', 'Shalimar Bagh',
    'Pitampura', 'Mangolpuri',
  ],

  // ─── Telangana ───────────────────────────────────────────────────────────
  Hyderabad: [
    'Banjara Hills', 'Jubilee Hills', 'Gachibowli', 'Madhapur', 'HITEC City',
    'Kondapur', 'Kukatpally', 'Miyapur', 'Manikonda', 'Nanakramguda',
    'Ameerpet', 'SR Nagar', 'Begumpet', 'Secunderabad', 'Bowenpally',
    'Secunderabad Cantonment', 'Malkajgiri', 'Uppal', 'LB Nagar', 'Dilsukhnagar',
    'Mehdipatnam', 'Masab Tank', 'Nampally', 'Abids', 'Charminar',
    'Old City', 'Falaknuma', 'Toli Chowki', 'Attapur', 'Rajendranagar',
    'Financial District', 'Raidurgam', 'Nanakramguda', 'Kokapet', 'Narsingi',
    'Kompally', 'Alwal', 'Quthbullapur', 'Medchal', 'Dundigal',
  ],
  Warangal: [
    'Hanamkonda', 'Kazipet', 'Warangal Urban', 'Subedari', 'Lashkar Bazaar',
    'Balasamudram', 'Naimnagar', 'Shayampet', 'Dharmasagar',
  ],

  // ─── Tamil Nadu ──────────────────────────────────────────────────────────
  Chennai: [
    'T Nagar', 'Anna Nagar', 'Velachery', 'Adyar', 'Besant Nagar',
    'Nungambakkam', 'Kilpauk', 'Purasaiwalkam', 'Park Town', 'Egmore',
    'Tambaram', 'Chromepet', 'Pallavaram', 'Porur', 'Vadapalani',
    'Kodambakkam', 'Ashok Nagar', 'KK Nagar', 'Arumbakkam', 'Saidapet',
    'Guindy', 'Perungudi', 'Sholinganallur', 'OMR', 'Siruseri',
    'Perambur', 'Pattabiram', 'Avadi', 'Ambattur', 'Maduravoyal',
    'Mylapore', 'Triplicane', 'Chepauk', 'Marina Beach', 'Royapettah',
  ],
  Coimbatore: [
    'RS Puram', 'Gandhipuram', 'Saibaba Colony', 'Peelamedu', 'Singanallur',
    'Tidel Park', 'Kalapatti', 'Vilankurichi', 'Podanur', 'Kuniyamuthur',
    'Ganapathy', 'Vadavalli', 'Kovaipudur', 'Eachanari', 'Ondipudur',
  ],

  // ─── West Bengal ─────────────────────────────────────────────────────────
  Kolkata: [
    'Park Street', 'Salt Lake (Bidhannagar)', 'New Town', 'Rajarhat', 'Howrah',
    'Behala', 'Tollygunge', 'Gariahat', 'Jodhpur Park', 'Lake Gardens',
    'Jadavpur', 'Kalighat', 'Alipore', 'Bhowanipore', 'Ballygunge',
    'Dhakuria', 'Santoshpur', 'Garia', 'Narendrapur', 'Baruipur',
    'Dunlop', 'Belgharia', 'Baranagar', 'Shyamnagar', 'Dum Dum',
    'Dakshineswar', 'Uttarpara', 'Serampore', 'Chandannagar', 'Hooghly',
  ],

  // ─── Gujarat ─────────────────────────────────────────────────────────────
  Ahmedabad: [
    'CG Road', 'SG Highway', 'Bodakdev', 'Vastrapur', 'Satellite',
    'Prahlad Nagar', 'Navrangpura', 'Paldi', 'Maninagar', 'Isanpur',
    'Nikol', 'Naroda', 'Chandkheda', 'Thaltej', 'South Bopal',
    'Gota', 'Motera', 'Sabarmati', 'Gandhinagar Road', 'Vastral',
  ],
  Surat: [
    'Adajan', 'Vesu', 'Pal', 'Katargam', 'Varachha',
    'Rander', 'Udhna', 'Puna Gam', 'Pandesara', 'Sachin Road',
    'Godadara', 'Piplod', 'Althan', 'Dumas Road', 'Singanpore',
  ],

  // ─── Rajasthan ───────────────────────────────────────────────────────────
  Jaipur: [
    'Malviya Nagar', 'Vaishali Nagar', 'Mansarovar', 'Chitrakoot', 'Tonk Road',
    'Jagatpura', 'Sanganer', 'Sitapura', 'Shipra Path', 'C Scheme',
    'MI Road', 'Pink Square', 'Civil Lines', 'Bani Park', 'Raja Park',
    'Sindhi Camp', 'Johari Bazaar', 'Hawa Mahal', 'Amber', 'Jhotwara',
  ],

  // ─── Kerala ──────────────────────────────────────────────────────────────
  Kochi: [
    'Edapally', 'Kakkanad', 'Vyttila', 'Panampilly Nagar', 'Marine Drive',
    'MG Road', 'Mattancherry', 'Fort Kochi', 'Kalamassery', 'Aluva',
    'Perumbavoor', 'Angamaly', 'Palarivattom', 'Thrikkakara', 'Eroor',
    'Maradu', 'Tripunithura', 'Cheranalloor', 'Vaduthala', 'Thevara',
  ],
  Thiruvananthapuram: [
    'Kowdiar', 'Pattom', 'Vazhuthacaud', 'Kesavadasapuram', 'Ulloor',
    'Medical College', 'Karamana', 'Palayam', 'East Fort', 'Thampanoor',
    'Vanchiyoor', 'Poojappura', 'Sasthamangalam', 'Bakery Junction', 'Killipalam',
  ],

  // ─── Uttar Pradesh ───────────────────────────────────────────────────────
  Lucknow: [
    'Hazratganj', 'Gomti Nagar', 'Aliganj', 'Indira Nagar', 'Vikas Nagar',
    'Alambagh', 'Chinhat', 'Kanpur Road', 'Ashiana', 'Mahanagar',
    'Charbagh', 'Aminabad', 'Lalbagh', 'Hussainganj', 'Narhi',
    'Sushant Golf City', 'Shaheed Path', 'Faizabad Road', 'Raebareli Road',
  ],
  Noida: [
    'Sector 18', 'Sector 44', 'Sector 62', 'Sector 63', 'Sector 15A',
    'Sector 50', 'Sector 51', 'Sector 55', 'Sector 56', 'Sector 76',
    'Sector 118', 'Sector 128', 'Sector 137', 'Sector 150', 'Sector 168',
    'Greater Noida West', 'Greater Noida Alpha', 'Knowledge Park', 'Techzone', 'Sector Gamma',
  ],

  // ─── Haryana ─────────────────────────────────────────────────────────────
  Gurugram: [
    'DLF Cyber City', 'MG Road', 'Sohna Road', 'Golf Course Road', 'NH-48',
    'Sector 14', 'Sector 17', 'Sector 29', 'Sector 43', 'Sector 56',
    'Palam Vihar', 'Udyog Vihar', 'Manesar', 'Badshahpur', 'Wazirabad',
    'DLF Phase 1', 'DLF Phase 2', 'DLF Phase 3', 'South City', 'Nirvana Country',
  ],

  // ─── Madhya Pradesh ──────────────────────────────────────────────────────
  Bhopal: [
    'MP Nagar', 'Arera Colony', 'Shahpura', 'Hoshangabad Road', 'Kolar Road',
    'New Market', 'Piplani', 'Govindpura', 'Bairagarh', 'Misrod',
    'Berasia Road', 'Ayodhya Bypass', 'Habibganj', 'Shyamla Hills', 'Mandideep',
  ],
  Indore: [
    'Vijay Nagar', 'Palasia', 'Navlakha', 'MG Road', 'Sapna Sangeeta',
    'Bhawarkuan', 'Bicholi Hapsi', 'Rau', 'Mhow Naka', 'Lasudia Mori',
    'Scheme 54', 'Scheme 78', 'LIG', 'MIG', 'Rajwada',
  ],

  // ─── Punjab ──────────────────────────────────────────────────────────────
  Chandigarh: [
    'Sector 17', 'Sector 22', 'Sector 35', 'Sector 43', 'Sector 44',
    'Sector 8', 'Sector 9', 'Sector 10', 'Sector 11', 'IT Park',
    'Industrial Area', 'Panchkula Sector 1', 'Panchkula Sector 7', 'Mohali Phase 1', 'Mohali Phase 11',
  ],
  Amritsar: [
    'Golden Temple', 'Ranjit Avenue', 'Majitha Road', 'GT Road', 'Batala Road',
    'Guru Nanak Nagar', 'Sultanwind', 'Chheharta', 'Mall Road', 'Lawrence Road',
  ],

  // ─── Goa ─────────────────────────────────────────────────────────────────
  Panaji: [
    'Miramar', 'Dona Paula', 'Caranzalem', 'Bambolim', 'Old Goa',
    'Patto', 'Ribandar', 'Taleigao', 'Santa Inez', 'Altinho',
  ],
  Margao: [
    'Monte Hill', 'Aquem', 'Fatorda', 'Comba', 'Gogol',
    'Borda', 'Rua de Outubro', 'Pajifond', 'Davorlim', 'Navelim',
  ],

  // ─── Odisha ──────────────────────────────────────────────────────────────
  Bhubaneswar: [
    'Patia', 'Jaydev Vihar', 'Nayapalli', 'Saheed Nagar', 'Chandrasekharpur',
    'Damana', 'Infocity', 'Khandagiri', 'Udyan Marg', 'Bapuji Nagar',
    'Master Canteen', 'Kalpana Square', 'Bomikhal', 'Rasulgarh', 'Mancheswar',
  ],

  // ─── Assam ───────────────────────────────────────────────────────────────
  Guwahati: [
    'Dispur', 'Ganeshguri', 'GS Road', 'RG Baruah Road', 'Jalukbari',
    'Ulubari', 'Fatasil Ambari', 'Bhangagarh', 'Sixmile', 'Beltola',
    'Maligaon', 'Adabari', 'Christian Basti', 'Pan Bazaar', 'Paltan Bazaar',
  ],
}

// Returns local areas for a given city
export function getLocalAreas(city) {
  return LOCAL_AREAS[city] || []
}

// Fallback: generic area names if city not mapped
export const DEFAULT_AREAS = [
  'City Center', 'Main Market', 'Railway Station', 'Bus Stand',
  'Old Town', 'New Town', 'Civil Lines', 'Cantonment',
  'Industrial Area', 'Residential Colony',
]
