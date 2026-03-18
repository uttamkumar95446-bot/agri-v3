// src/utils/locationData.js
export const COUNTRIES = ['India'];

export const STATES_BY_COUNTRY = {
  India: [
    'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
    'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
    'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
    'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
    'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
    'Delhi','Jammu and Kashmir','Ladakh',
  ],
};

export const DISTRICTS_BY_STATE = {
  'Madhya Pradesh': ['Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Rewa','Sagar','Satna','Vidisha','Raisen','Betul','Hoshangabad','Khandwa','Khargone','Dewas','Shajapur','Mandsaur','Neemuch','Ratlam','Dhar','Jhabua','Alirajpur','Barwani','Burhanpur','Chhindwara','Seoni','Balaghat','Mandla','Dindori','Anuppur','Umaria','Shahdol','Sidhi','Singrauli','Panna','Chhatarpur','Tikamgarh','Datia','Shivpuri','Guna','Ashoknagar','Morena','Bhind','Sheopur','Narsinghpur','Rajendragram'],
  'Maharashtra': ['Pune','Mumbai','Nashik','Nagpur','Aurangabad','Solapur','Kolhapur','Amravati','Latur','Satara','Sangli','Jalgaon','Ahmednagar','Dhule','Nandurbar','Buldana','Akola','Washim','Yavatmal','Wardha','Gadchiroli','Chandrapur','Bhandara','Gondia','Hingoli','Nanded','Parbhani','Osmanabad','Bid','Jalna','Raigad','Ratnagiri','Sindhudurg','Thane','Palghar','Mumbai Suburban'],
  'Punjab': ['Amritsar','Ludhiana','Jalandhar','Patiala','Bathinda','Mohali','Gurdaspur','Hoshiarpur','Nawanshahr','Rupnagar','Fatehgarh Sahib','Moga','Firozpur','Muktsar','Faridkot','Barnala','Sangrur','Mansa','Tarn Taran','Kapurthala','Pathankot'],
  'Uttar Pradesh': ['Lucknow','Kanpur','Agra','Varanasi','Allahabad','Ghaziabad','Noida','Meerut','Bareilly','Moradabad','Aligarh','Gorakhpur','Jhansi','Mathura','Firozabad','Muzaffarnagar','Saharanpur','Rampur','Shahjahanpur','Bahraich','Gonda','Sitapur','Lakhimpur Kheri','Hardoi','Rae Bareli','Fatehpur','Pratapgarh','Jaunpur','Azamgarh','Mirzapur','Sonbhadra','Bijnor','Amroha','Sambhal','Etawah','Farrukhabad','Mainpuri','Unnao','Bulandshahr','Hapur'],
  'Rajasthan': ['Jaipur','Jodhpur','Kota','Udaipur','Bikaner','Ajmer','Sikar','Alwar','Bharatpur','Sri Ganganagar','Pali','Jhunjhunu','Chittorgarh','Nagaur','Tonk','Sawai Madhopur','Dausa','Bundi','Jhalawar','Barmer','Jaisalmer','Banswara','Churu','Dungarpur','Hanumangarh','Jalore','Karauli','Pratapgarh','Rajsamand','Sirohi'],
  'Gujarat': ['Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar','Jamnagar','Junagadh','Gandhinagar','Anand','Mehsana','Patan','Banaskantha','Sabarkantha','Aravalli','Mahisagar','Kheda','Nadiad','Panchmahal','Dahod','Chhota Udaipur','Vadodara Rural','Bharuch','Narmada','Surat Rural','Navsari','Valsad','Dang','Tapi','Amreli','Gir Somnath','Porbandar','Devbhumi Dwarka','Morbi','Surendranagar','Botad','Kutch'],
  'Karnataka': ['Bangalore','Mysore','Hubli','Dharwad','Mangalore','Belagavi','Kalaburagi','Shivamogga','Ballari','Vijayapura','Bidar','Raichur','Koppal','Gadag','Haveri','Uttara Kannada','Udupi','Dakshina Kannada','Kodagu','Hassan','Chikmagalur','Tumkur','Chitradurga','Davangere','Ramanagara','Kolar','Chikkaballapur','Bengaluru Rural','Mandya','Chamarajanagar','Yadgir'],
  'Tamil Nadu': ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tirunelveli','Tiruppur','Vellore','Erode','Thoothukkudi','Dindigul','Thanjavur','Ranipet','Sivaganga','Virudhunagar','Nagapattinam','Tiruvarur','Villupuram','Cuddalore','Namakkal','Karur','Perambalur','Ariyalur','Pudukkottai','Krishnagiri','Dharmapuri','Nilgiris','Kanchipuram','Tiruvallur','Chengalpattu','Kallakurichi'],
  'Andhra Pradesh': ['Visakhapatnam','Vijayawada','Guntur','Nellore','Kurnool','Kadapa','Tirupati','Kakinada','Rajahmundry','Eluru','Ongole','Anantapur','Chittoor','Srikakulam','Vizianagaram','West Godavari','East Godavari','Krishna','Prakasam','Nellore','YSR Kadapa','Kurnool','Anantapur','Chittoor'],
  'Telangana': ['Hyderabad','Warangal','Nizamabad','Karimnagar','Ramagundam','Khammam','Mahbubnagar','Nalgonda','Adilabad','Suryapet','Siddipet','Vikarabad','Sangareddy','Medchal','Rangareddy','Wanaparthy','Gadwal','Nagarkurnool','Narayanpet','Mancherial','Asifabad','Nirmal','Jagitial','Rajanna Sircilla','Jayashankar','Bhadradri'],
  'West Bengal': ['Kolkata','Howrah','Durgapur','Asansol','Siliguri','Darjeeling','Jalpaiguri','Cooch Behar','Alipurduar','Malda','Murshidabad','Birbhum','Burdwan','Bankura','Purulia','Hooghly','North 24 Parganas','South 24 Parganas','Nadia','East Midnapore','West Midnapore','Jhargram'],
  'Bihar': ['Patna','Gaya','Muzaffarpur','Bhagalpur','Darbhanga','Purnia','Araria','Kishanganj','Supaul','Madhepura','Saharsa','Khagaria','Begusarai','Samastipur','Sitamarhi','Sheohar','Madhubani','East Champaran','West Champaran','Gopalganj','Siwan','Saran','Vaishali','Nalanda','Nawada','Aurangabad','Arwal','Jehanabad','Rohtas','Buxar','Bhojpur','Kaimur','Lakhisarai','Sheikhpura','Munger','Jahanabad','Jamui','Banka','Kajal'],
  'Haryana': ['Gurugram','Faridabad','Rohtak','Hisar','Panipat','Sonipat','Ambala','Yamunanagar','Karnal','Kaithal','Jind','Bhiwani','Mahendragarh','Rewari','Jhajjar','Gurgaon','Mewat','Palwal','Fatehabad','Sirsa','Kurukshetra','Panchkula','Chandigarh'],
  'Default': ['District 1','District 2','District 3'],
};

export const getCities = (district) => {
  // Return some sample cities for each district
  // In production, yeh ek full database hoga
  const cityMap = {
    'Bhopal': ['Bhopal City','Berasia','Phanda','Kolua','Ratibad','Mandideep'],
    'Indore': ['Indore City','Mhow','Depalpur','Sanwer','Hatod','Tihi'],
    'Lucknow': ['Lucknow City','Malihabad','Bakshi Ka Talab','Mohanlalganj','Chinhat','Kakori'],
    'Patna': ['Patna City','Phulwari','Danapur','Fatuha','Khusrupur','Barh'],
    'Jaipur': ['Jaipur City','Sanganer','Amber','Dudu','Chomu','Phagi'],
    'Default': ['Main City','Town 1','Town 2','Village 1','Village 2'],
  };
  return cityMap[district] || cityMap['Default'];
};

export const FARMING_TYPES = {
  en: ['Kharif (Monsoon)','Rabi (Winter)','Zaid (Summer)','Mixed Farming','Organic Farming','Horticulture','Floriculture','Dairy Farming','Poultry','Fish Farming'],
  hi: ['खरीफ (मानसून)','रबी (सर्दी)','जायद (गर्मी)','मिश्रित खेती','जैविक खेती','बागवानी','फूलों की खेती','डेयरी फार्मिंग','मुर्गी पालन','मछली पालन'],
};
