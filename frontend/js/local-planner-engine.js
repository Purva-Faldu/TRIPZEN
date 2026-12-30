/**
 * YatraSetu Client-Side Preview Trip Generator
 * Used ONLY when the Express backend API is offline/unreachable (e.g., static
 * preview mode on localhost:8080 without Node.js). When the Node.js backend
 * is running, the frontend always uses POST /api/trips/generate.
 */

const PREVIEW_DESTINATIONS = [
  {
    id: 'dest-manali', slug: 'manali', name: 'Manali', stateOrRegion: 'Himachal Pradesh', country: 'India', scope: 'domestic',
    shortDescription: 'Snow-draped valleys, pine trails, riverside cafes and Himalayan adventure.',
    imageUrl: '/assets/images/cat-mountains.jpg', bestSeason: 'Oct – Jun', dailyBudgetMin: 1700, dailyBudgetMid: 3400,
    lat: 32.2432, lng: 77.1892, rating: 4.7, categories: ['mountains', 'adventure', 'snow', 'romantic', 'lakes'],
    attractions: [
      { name: 'Hadimba Devi Temple', area: 'Dhungri Forest', durationHrs: 1.5, cost: 0, lat: 32.2484, lng: 77.1806, type: 'sightseeing', tag: 'spiritual' },
      { name: 'Old Manali Riverside Walk', area: 'Old Manali', durationHrs: 2, cost: 0, lat: 32.2564, lng: 77.1835, type: 'leisure', tag: 'relaxed' },
      { name: 'Solang Valley & Ropeway Point', area: 'Solang', durationHrs: 3.5, cost: 450, lat: 32.3164, lng: 77.1578, type: 'activity', tag: 'adventure' },
      { name: 'Jogini Waterfall Trail', area: 'Vashisht', durationHrs: 2.5, cost: 0, lat: 32.2752, lng: 77.1877, type: 'activity', tag: 'nature' },
      { name: 'Naggar Castle & Art Gallery', area: 'Naggar', durationHrs: 2, cost: 100, lat: 32.1149, lng: 77.1726, type: 'sightseeing', tag: 'historical' },
      { name: 'Vashisht Hot Springs & Village', area: 'Vashisht', durationHrs: 1.5, cost: 0, lat: 32.2647, lng: 77.1885, type: 'leisure', tag: 'relaxed' },
      { name: 'Mall Road & Local Craft Stalls', area: 'Central Manali', durationHrs: 2, cost: 0, lat: 32.2435, lng: 77.1891, type: 'shopping', tag: 'shopping' },
    ],
    hiddenPlaces: ['Sethon Village', 'Jana Waterfall Trail', 'Sajla Temple Ridge'],
    baseTransport: { train: 1200, bus: 1600, flight: 7800, private_car: 4200, rental_car: 3600, bike: 2200, self_drive: 3400, public_transport: 950 },
    distanceKm: 540,
  },
  {
    id: 'dest-rishikesh', slug: 'rishikesh', name: 'Rishikesh', stateOrRegion: 'Uttarakhand', country: 'India', scope: 'domestic',
    shortDescription: 'Sacred Ganga ghats, yoga retreats, river rafting and Himalayan foothills.',
    imageUrl: '/assets/images/cat-spiritual.jpg', bestSeason: 'Sep – Apr', dailyBudgetMin: 1150, dailyBudgetMid: 2500,
    lat: 30.0869, lng: 78.2676, rating: 4.6, categories: ['spiritual', 'adventure', 'mountains', 'lakes', 'forests'],
    attractions: [
      { name: 'Triveni Ghat Evening Ganga Aarti', area: 'Triveni Ghat', durationHrs: 1.5, cost: 0, lat: 30.1033, lng: 78.2948, type: 'sightseeing', tag: 'spiritual' },
      { name: 'Ram Jhula & Parmarth Niketan Walk', area: 'Swarg Ashram', durationHrs: 2, cost: 0, lat: 30.1235, lng: 78.3137, type: 'sightseeing', tag: 'relaxed' },
      { name: 'Shivpuri Ganga River Rafting', area: 'Shivpuri', durationHrs: 3, cost: 650, lat: 30.1369, lng: 78.3877, type: 'activity', tag: 'adventure' },
      { name: 'Beatles Ashram (Chaurasi Kutia)', area: 'Swarg Ashram', durationHrs: 2, cost: 150, lat: 30.1145, lng: 78.3132, type: 'sightseeing', tag: 'cultural' },
      { name: 'Neer Garh Waterfall Hike', area: 'Tapovan', durationHrs: 2.5, cost: 50, lat: 30.1456, lng: 78.3168, type: 'activity', tag: 'nature' },
      { name: 'Kunjapuri Devi Sunrise Point', area: 'Narendra Nagar', durationHrs: 3, cost: 200, lat: 30.1725, lng: 78.3347, type: 'sightseeing', tag: 'photography' },
    ],
    hiddenPlaces: ['Vashishta Gufa', 'Patna Waterfall', 'Phool Chatti Riverbank'],
    baseTransport: { train: 750, bus: 1100, flight: 5600, private_car: 2800, rental_car: 2400, bike: 1500, self_drive: 2200, public_transport: 600 },
    distanceKm: 250,
  },
  {
    id: 'dest-goa', slug: 'goa', name: 'Goa', stateOrRegion: 'Goa', country: 'India', scope: 'domestic',
    shortDescription: 'Golden beaches, Portuguese heritage lanes, coastal sunsets and vibrant cafes.',
    imageUrl: '/assets/images/cat-beaches.jpg', bestSeason: 'Nov – Feb', dailyBudgetMin: 1900, dailyBudgetMid: 4100,
    lat: 15.4909, lng: 73.8278, rating: 4.6, categories: ['beaches', 'romantic', 'city', 'cultural', 'adventure', 'islands'],
    attractions: [
      { name: 'Fontainhas Latin Quarter Walk', area: 'Panaji', durationHrs: 2, cost: 0, lat: 15.4968, lng: 73.8299, type: 'sightseeing', tag: 'cultural' },
      { name: 'Chapora Fort & Vagator Sunset', area: 'North Goa', durationHrs: 2, cost: 0, lat: 15.6062, lng: 73.7364, type: 'sightseeing', tag: 'photography' },
      { name: 'Palolem Quiet Cove & Kayaking', area: 'South Goa', durationHrs: 3, cost: 400, lat: 15.01, lng: 74.0232, type: 'activity', tag: 'beaches' },
      { name: 'Basilica of Bom Jesus & Old Goa', area: 'Old Goa', durationHrs: 2, cost: 0, lat: 15.5009, lng: 73.9116, type: 'sightseeing', tag: 'historical' },
      { name: 'Agonda Beach Leisure Afternoon', area: 'South Goa', durationHrs: 2.5, cost: 0, lat: 15.0454, lng: 73.9866, type: 'leisure', tag: 'relaxed' },
      { name: 'Anjuna Coastal Market', area: 'Anjuna', durationHrs: 2, cost: 0, lat: 15.5736, lng: 73.7407, type: 'shopping', tag: 'shopping' },
    ],
    hiddenPlaces: ['Kakolem Tiger Beach', 'Divar Island Ferry', 'Butterfly Beach Trail'],
    baseTransport: { train: 1450, bus: 1900, flight: 6200, private_car: 4800, rental_car: 3900, bike: 2400, self_drive: 3600, public_transport: 1100 },
    distanceKm: 600,
  },
  {
    id: 'dest-jaipur', slug: 'jaipur', name: 'Jaipur', stateOrRegion: 'Rajasthan', country: 'India', scope: 'domestic',
    shortDescription: 'Royal sandstone forts, bustling bazaars, palaces and rich Rajasthani heritage.',
    imageUrl: '/assets/images/cat-historical.jpg', bestSeason: 'Oct – Mar', dailyBudgetMin: 1500, dailyBudgetMid: 3200,
    lat: 26.9124, lng: 75.7873, rating: 4.7, categories: ['historical', 'cultural', 'city', 'deserts', 'romantic'],
    attractions: [
      { name: 'Amber Fort Courtyard & Mirror Hall', area: 'Amer', durationHrs: 3, cost: 150, lat: 26.9855, lng: 75.8513, type: 'sightseeing', tag: 'historical' },
      { name: 'Hawa Mahal & Old City Lanes', area: 'Badi Choupad', durationHrs: 1.5, cost: 50, lat: 26.9239, lng: 75.8267, type: 'sightseeing', tag: 'photography' },
      { name: 'City Palace & Jantar Mantar', area: 'Pink City', durationHrs: 2.5, cost: 300, lat: 26.9258, lng: 75.8237, type: 'sightseeing', tag: 'historical' },
      { name: 'Nahargarh Fort Panoramic Sunset', area: 'Aravalli Ridge', durationHrs: 2, cost: 50, lat: 26.9373, lng: 75.8155, type: 'leisure', tag: 'relaxed' },
      { name: 'Johari & Bapu Bazaar Craft Walk', area: 'Old Jaipur', durationHrs: 2, cost: 0, lat: 26.9189, lng: 75.8256, type: 'shopping', tag: 'shopping' },
      { name: 'Panna Meena ka Kund Stepwell', area: 'Amer', durationHrs: 1, cost: 0, lat: 26.9882, lng: 75.8492, type: 'sightseeing', tag: 'photography' },
    ],
    hiddenPlaces: ['Galtaji Temple Steps', 'Kishanpole Artisan Lanes', 'Chandlai Quiet Lake'],
    baseTransport: { train: 800, bus: 1150, flight: 4900, private_car: 2900, rental_car: 2400, bike: 1600, self_drive: 2200, public_transport: 650 },
    distanceKm: 280,
  },
  {
    id: 'dest-munnar', slug: 'munnar', name: 'Munnar & Wayanad Hills', stateOrRegion: 'Kerala', country: 'India', scope: 'domestic',
    shortDescription: 'Emerald tea estates, misty forest waterfalls and calm wildlife sanctuaries.',
    imageUrl: '/assets/images/cat-forests.jpg', bestSeason: 'Sep – Mar', dailyBudgetMin: 1650, dailyBudgetMid: 3400,
    lat: 10.0889, lng: 77.0595, rating: 4.8, categories: ['forests', 'mountains', 'lakes', 'wildlife', 'romantic'],
    attractions: [
      { name: 'Kolukkumalai & Tea Museum Walk', area: 'Nullatanni', durationHrs: 2.5, cost: 150, lat: 10.0882, lng: 77.0525, type: 'sightseeing', tag: 'cultural' },
      { name: 'Eravikulam National Park Trail', area: 'Rajamalai', durationHrs: 3, cost: 200, lat: 10.2, lng: 77.0558, type: 'activity', tag: 'wildlife' },
      { name: 'Mattupetty Dam & Echo Point', area: 'Mattupetty', durationHrs: 2, cost: 100, lat: 10.1056, lng: 77.1235, type: 'sightseeing', tag: 'lakes' },
      { name: 'Attukad Waterfall Viewpoint', area: 'Pallivasal', durationHrs: 1.5, cost: 0, lat: 10.0566, lng: 77.0394, type: 'leisure', tag: 'nature' },
      { name: 'Top Station Cloud Ridge', area: 'Kundala', durationHrs: 2.5, cost: 50, lat: 10.1236, lng: 77.2464, type: 'sightseeing', tag: 'photography' },
    ],
    hiddenPlaces: ['Gap Road Quiet Meadow', 'Lakkam Forest Pool', 'Meesapulimala Base View'],
    baseTransport: { train: 1550, bus: 1850, flight: 7200, private_car: 4400, rental_car: 3600, bike: 2100, self_drive: 3400, public_transport: 1000 },
    distanceKm: 680,
  },
  {
    id: 'dest-jaisalmer', slug: 'jaisalmer', name: 'Jaisalmer', stateOrRegion: 'Rajasthan', country: 'India', scope: 'domestic',
    shortDescription: 'Golden sandstone living fort, serene desert dunes and starlit camp nights.',
    imageUrl: '/assets/images/cat-deserts.jpg', bestSeason: 'Oct – Feb', dailyBudgetMin: 1600, dailyBudgetMid: 3400,
    lat: 26.9157, lng: 70.9083, rating: 4.6, categories: ['deserts', 'historical', 'cultural', 'adventure', 'romantic'],
    attractions: [
      { name: 'Jaisalmer Living Fort & Jain Temples', area: 'Sonar Qila', durationHrs: 2.5, cost: 100, lat: 26.9124, lng: 70.9126, type: 'sightseeing', tag: 'historical' },
      { name: 'Patwon Ki Haveli Architecture Walk', area: 'Old Town', durationHrs: 1.5, cost: 100, lat: 26.9159, lng: 70.9144, type: 'sightseeing', tag: 'cultural' },
      { name: 'Gadisar Lake Morning Boating', area: 'Gadisar', durationHrs: 1.5, cost: 150, lat: 26.9061, lng: 70.9225, type: 'leisure', tag: 'lakes' },
      { name: 'Sam Sand Dunes Sunset & Folk Music', area: 'Thar Desert', durationHrs: 3.5, cost: 600, lat: 26.8286, lng: 70.5112, type: 'activity', tag: 'deserts' },
    ],
    hiddenPlaces: ['Khuri Quiet Dunes', 'Amar Sagar Jain Shrine', 'Lodurva Ancient Temple'],
    baseTransport: { train: 1350, bus: 1750, flight: 6900, private_car: 4900, rental_car: 4200, bike: 2500, self_drive: 3900, public_transport: 950 },
    distanceKm: 760,
  },
  {
    id: 'dest-bali', slug: 'bali', name: 'Bali', stateOrRegion: 'Bali', country: 'Indonesia', scope: 'international',
    shortDescription: 'Emerald rice terraces, cliffside temples, island coves and wellness retreats.',
    imageUrl: '/assets/images/cat-international.jpg', bestSeason: 'Apr – Oct', dailyBudgetMin: 3600, dailyBudgetMid: 6500,
    lat: -8.4095, lng: 115.1889, rating: 4.8, categories: ['islands', 'beaches', 'forests', 'spiritual', 'romantic', 'cultural'],
    attractions: [
      { name: 'Tegallalang Rice Terrace Walk', area: 'Ubud', durationHrs: 2, cost: 250, lat: -8.4312, lng: 115.2793, type: 'sightseeing', tag: 'photography' },
      { name: 'Uluwatu Cliff Temple & Sunset', area: 'Bukit Peninsula', durationHrs: 2.5, cost: 550, lat: -8.8291, lng: 115.0849, type: 'sightseeing', tag: 'spiritual' },
      { name: 'Ubud Art Market & Palace', area: 'Central Ubud', durationHrs: 2, cost: 0, lat: -8.5069, lng: 115.2625, type: 'shopping', tag: 'cultural' },
      { name: 'Tanah Lot Coastal Shrine', area: 'Tabanan', durationHrs: 2, cost: 400, lat: -8.6212, lng: 115.0868, type: 'sightseeing', tag: 'spiritual' },
      { name: 'Tegenungan Waterfall Morning', area: 'Gianyar', durationHrs: 2, cost: 200, lat: -8.5753, lng: 115.2889, type: 'activity', tag: 'lakes' },
    ],
    hiddenPlaces: ['Sidemen Valley', 'Tibumana Waterfall', 'Amed Fishing Village'],
    baseTransport: { flight: 26000, public_transport: 26000 },
    distanceKm: 4900,
  },
  {
    id: 'dest-dubai', slug: 'dubai', name: 'Dubai', stateOrRegion: 'Dubai', country: 'United Arab Emirates', scope: 'international',
    shortDescription: 'Futuristic skyline, desert safaris, waterfront souks and world-class dining.',
    imageUrl: '/assets/images/dest-dubai.jpg', bestSeason: 'Nov – Mar', dailyBudgetMin: 5600, dailyBudgetMid: 10200,
    lat: 25.2048, lng: 55.2708, rating: 4.7, categories: ['city', 'deserts', 'adventure', 'romantic', 'cultural'],
    attractions: [
      { name: 'Al Fahidi District & Abra Boat', area: 'Old Dubai', durationHrs: 2.5, cost: 120, lat: 25.2636, lng: 55.2972, type: 'sightseeing', tag: 'cultural' },
      { name: 'Downtown Fountain & Burj Promenade', area: 'Downtown', durationHrs: 2.5, cost: 0, lat: 25.1972, lng: 55.2744, type: 'sightseeing', tag: 'city' },
      { name: 'Arabian Desert Sunset Safari', area: 'Lahbab Dunes', durationHrs: 4, cost: 2800, lat: 25.004, lng: 55.6626, type: 'activity', tag: 'deserts' },
      { name: 'Dubai Marina Evening Walk', area: 'Marina', durationHrs: 2, cost: 0, lat: 25.0805, lng: 55.1403, type: 'leisure', tag: 'romantic' },
    ],
    hiddenPlaces: ['Alserkal Arts Avenue', 'Hatta Mountain Dam', 'Kite Beach Quiet Stretch'],
    baseTransport: { flight: 21500, public_transport: 21500 },
    distanceKm: 2200,
  },
  {
    id: 'dest-alps', slug: 'interlaken', name: 'Interlaken & Alps', stateOrRegion: 'Bernese Oberland', country: 'Switzerland', scope: 'international',
    shortDescription: 'Turquoise alpine lakes, glacier railways and storybook mountain villages.',
    imageUrl: '/assets/images/dest-interlaken.jpg', bestSeason: 'May – Sep', dailyBudgetMin: 11200, dailyBudgetMid: 18500,
    lat: 46.6863, lng: 7.8632, rating: 4.9, categories: ['mountains', 'snow', 'lakes', 'romantic', 'adventure'],
    attractions: [
      { name: 'Harder Kulm Viewpoint', area: 'Interlaken', durationHrs: 2, cost: 3400, lat: 46.6974, lng: 7.8511, type: 'sightseeing', tag: 'photography' },
      { name: 'Lauterbrunnen Valley Waterfalls', area: 'Lauterbrunnen', durationHrs: 3, cost: 900, lat: 46.5935, lng: 7.9091, type: 'sightseeing', tag: 'lakes' },
      { name: 'Lake Brienz Scenic Promenade', area: 'Brienz', durationHrs: 2.5, cost: 1600, lat: 46.7544, lng: 8.0338, type: 'leisure', tag: 'relaxed' },
      { name: 'Grindelwald First Cliff Walk', area: 'Grindelwald', durationHrs: 3.5, cost: 5200, lat: 46.6625, lng: 8.0558, type: 'activity', tag: 'adventure' },
    ],
    hiddenPlaces: ['Iseltwald Pier', 'Giessbach Falls Path', 'Spiez Castle Gardens'],
    baseTransport: { flight: 58000, public_transport: 58000 },
    distanceKm: 6100,
  },
];

const ACC_MULT = { hostel: 0.48, camping: 0.55, budget: 0.72, homestay: 0.85, standard: 1.15, resort: 1.65, premium: 1.9, luxury: 3.1 };
const DINING_DAILY = { street_food: 280, local: 420, budget: 520, hotel_meals: 900, premium: 1650 };
const TRANSPORT_LABELS = { bus: 'Bus', train: 'Train', flight: 'Flight', private_car: 'Private Car', rental_car: 'Rental Car', bike: 'Bike', self_drive: 'Self-drive', public_transport: 'Local Public Transport' };

const HOTEL_TIERS = [
  { key: 'hostel', nameSuffix: 'Backpacker Hostel & Dorms', factor: 0.48, rating: 4.3, amenities: ['Free Wi-Fi', 'Lockers', 'Common Lounge', 'RO Water'] },
  { key: 'camping', nameSuffix: 'Scenic Nature Camp', factor: 0.55, rating: 4.4, amenities: ['Tented Stay', 'Bonfire Area', 'Guided Walk', 'Breakfast'] },
  { key: 'budget', nameSuffix: 'Comfort Budget Inn', factor: 0.72, rating: 4.2, amenities: ['Free Wi-Fi', 'Clean AC/Fan Rooms', '24h Reception', 'Hot Water'] },
  { key: 'homestay', nameSuffix: 'Local Heritage Homestay', factor: 0.85, rating: 4.7, amenities: ['Home-style Meals', 'Free Wi-Fi', 'Host Guidance', 'Terrace'] },
  { key: 'standard', nameSuffix: 'Grand Horizon Hotel', factor: 1.15, rating: 4.4, amenities: ['Breakfast Included', 'Wi-Fi', 'Room Service', 'Parking'] },
  { key: 'resort', nameSuffix: 'Emerald Valley Resort', factor: 1.65, rating: 4.6, amenities: ['Pool', 'Garden Views', 'In-house Dining', 'Spa Access'] },
  { key: 'premium', nameSuffix: 'Crestline Boutique Suites', factor: 1.9, rating: 4.7, amenities: ['Hill/City Views', 'Fitness Center', 'Shuttle', 'Breakfast'] },
  { key: 'luxury', nameSuffix: 'Royal Meridian Sanctuary', factor: 3.1, rating: 4.9, amenities: ['Infinity Pool', 'Concierge', 'Fine Dining', 'Private Balcony'] },
];

const DIETARY_MENUS = {
  jain: { label: 'Jain (No Onion, Garlic, Root Veg or Non-Veg)', dishes: ['Jain Dal Tadka & Phulka', 'Paneer Lababdar (Jain)', 'Sabudana Khichdi', 'Jain Vegetable Pulao', 'Sattvic Thali'], cuisine: 'Pure Veg & Jain Sattvic', costFactor: 1.0, prefix: 'Sattvic' },
  pure_veg: { label: 'Pure Vegetarian', dishes: ['Regional Veg Thali', 'Masala Dosa & Coffee', 'Paneer Tikka Masala', 'Jeera Rice & Dal Fry'], cuisine: 'Pure Vegetarian Indian', costFactor: 0.95, prefix: 'Rasoi' },
  vegetarian: { label: 'Vegetarian', dishes: ['Artisan Veg Thali', 'Seasonal Veg Curry', 'Stuffed Paratha & Curd', 'Millet Khichdi'], cuisine: 'Vegetarian & Regional', costFactor: 1.0, prefix: 'Green Leaf' },
  vegan: { label: 'Vegan (Plant-Based, Dairy-Free)', dishes: ['Coconut Chickpea Curry', 'Tofu Grain Bowl', 'Roasted Veg Salad', 'Spiced Lentil Soup'], cuisine: 'Plant-Based & Vegan', costFactor: 1.12, prefix: 'Earth Bowl' },
  non_veg: { label: 'Non-Vegetarian', dishes: ['Local Grilled Specialties', 'Signature Regional Curry', 'Fresh Catch Platter', 'Traditional Thali'], cuisine: 'Regional Multi-Cuisine', costFactor: 1.18, prefix: 'Heritage Spice' },
  no_preference: { label: 'All Cuisines', dishes: ['Chef Seasonal Thali', 'Local Street Favorites', 'Regional Rice & Curry', 'Artisan Cafe Lunch'], cuisine: 'Local & Multi-Cuisine', costFactor: 1.05, prefix: 'Courtyard' },
};

const DINING_META = {
  street_food: { label: 'Street Food', baseCost: 120 },
  local: { label: 'Local Restaurants', baseCost: 220 },
  budget: { label: 'Budget Restaurants', baseCost: 260 },
  hotel_meals: { label: 'Hotel Meals', baseCost: 420 },
  premium: { label: 'Premium Dining', baseCost: 780 },
};

function selectDest(input) {
  const scope = input.destinationScope || 'domestic';
  const scopeList = PREVIEW_DESTINATIONS.filter((d) => d.scope === scope);
  if (input.destinationMode === 'specific') {
    if (input.destinationSlug) {
      const m = PREVIEW_DESTINATIONS.find((d) => d.slug === input.destinationSlug);
      if (m) return m;
    }
    if (input.destinationQuery) {
      const q = input.destinationQuery.toLowerCase();
      const m = PREVIEW_DESTINATIONS.find((d) => d.name.toLowerCase().includes(q) || d.stateOrRegion.toLowerCase().includes(q) || d.country.toLowerCase().includes(q));
      if (m) return m;
    }
  }
  const desired = new Set(input.categories || []);
  const pax = Math.max(1, (Number(input.adults) || 1) + (Number(input.children) || 0));
  const totalBudget = input.budgetBasis === 'per_person' ? input.budget * pax : input.budget;
  const dailyPP = totalBudget / Math.max(1, pax * (Number(input.durationDays) || 4));
  const ranked = (scopeList.length ? scopeList : PREVIEW_DESTINATIONS).map((d) => ({
    d,
    score: d.categories.filter((c) => desired.has(c)).length * 3 + (dailyPP >= d.dailyBudgetMin ? 2 : 0) + (dailyPP >= d.dailyBudgetMid ? 1 : 0),
  })).sort((a, b) => b.score - a.score);
  return ranked[0].d;
}

function estimateTransport(dest, mode, adults, children) {
  let perPax = dest.baseTransport?.[mode];
  if (!perPax || perPax <= 0) perPax = dest.baseTransport?.flight || dest.baseTransport?.train || 1500;
  if (['private_car', 'rental_car', 'self_drive'].includes(mode)) {
    return Math.round(perPax * Math.max(1, Math.ceil((adults + children * 0.7) / 4)));
  }
  if (mode === 'bike') {
    return Math.round(perPax * Math.max(1, Math.ceil(adults / 2)));
  }
  return Math.round(perPax * (adults + children * 0.75));
}

export function generateLocalTripPlan(input) {
  const destination = selectDest(input);
  const adults = Math.max(1, Number(input.adults) || 1);
  const children = Math.max(0, Number(input.children) || 0);
  const travellers = adults + children;
  const days = Math.max(1, Math.min(30, Number(input.durationDays) || 4));
  const nights = Math.max(0, days - 1);
  const totalBudget = input.budgetBasis === 'per_person' ? Math.round(input.budget * travellers) : Math.round(input.budget);

  const preferredMode = input.preferredTransport || 'train';
  const transportTotal = estimateTransport(destination, preferredMode, adults, children);

  const rooms = input.roomType === 'multiple' ? Math.max(2, Math.ceil((adults + children * 0.5) / 2))
    : input.roomType === 'single' ? Math.max(1, Math.ceil(adults))
      : Math.max(1, Math.ceil((adults + children * 0.5) / 2.2));
  const baseRoom = destination.dailyBudgetMid * 0.55;
  const nightlyRate = Math.max(destination.scope === 'international' ? 1800 : 550, Math.round(baseRoom * (ACC_MULT[input.accommodationType] || 0.72)));
  const accommodationTotal = nights * rooms * nightlyRate;

  const styles = input.diningStyles?.length ? input.diningStyles : ['local', 'budget'];
  const avgFood = styles.reduce((s, k) => s + (DINING_DAILY[k] || 500), 0) / styles.length;
  const intlScale = destination.scope === 'international' ? 2.1 : 1;
  const foodTotal = Math.round(avgFood * intlScale * (adults + children * 0.6) * days);

  const styleSet = new Set(input.travelStyles || []);
  let sightseeingTotal = Math.round((styleSet.has('relaxed') ? 160 : 240) * intlScale * (adults + children * 0.5) * days);
  let activitiesTotal = Math.round((styleSet.has('adventure') ? 480 : styleSet.has('luxury') ? 680 : 250) * intlScale * (adults + children * 0.5) * Math.max(1, days - 1));
  const localTransportTotal = Math.round((destination.scope === 'international' ? 950 : 320) * Math.max(1, Math.ceil(travellers / 3)) * days);
  let shoppingTotal = Math.round(Math.min((styleSet.has('shopping') ? 1500 : totalBudget * 0.05 / travellers) * travellers, totalBudget * 0.1));
  let emergencyBuffer = Math.round(totalBudget * 0.1);

  let rawSum = transportTotal + accommodationTotal + foodTotal + sightseeingTotal + activitiesTotal + localTransportTotal + shoppingTotal + emergencyBuffer;
  const optimizedNotes = [];
  if (rawSum > totalBudget) {
    shoppingTotal = Math.min(shoppingTotal, Math.round(totalBudget * 0.04));
    emergencyBuffer = Math.min(emergencyBuffer, Math.max(500, Math.round(totalBudget * 0.08)));
    optimizedNotes.push('Trimmed discretionary shopping allowance to prioritize stay, food and transport costs.');
    rawSum = transportTotal + accommodationTotal + foodTotal + sightseeingTotal + activitiesTotal + localTransportTotal + shoppingTotal + emergencyBuffer;
  }
  if (rawSum > totalBudget) {
    const gap = rawSum - totalBudget;
    const tAct = Math.min(gap, Math.round(activitiesTotal * 0.55));
    activitiesTotal -= tAct;
    const tSight = Math.min(gap - tAct, Math.round(sightseeingTotal * 0.4));
    sightseeingTotal -= tSight;
    if (tAct + tSight > 0) optimizedNotes.push('Prioritized scenic free-entry attractions to better protect your budget.');
    rawSum = transportTotal + accommodationTotal + foodTotal + sightseeingTotal + activitiesTotal + localTransportTotal + shoppingTotal + emergencyBuffer;
  }

  const isSufficient = rawSum <= totalBudget;
  const shortfallInr = isSufficient ? 0 : rawSum - totalBudget;
  const remainingBudgetInr = isSufficient ? totalBudget - rawSum : 0;

  const alternatives = [];
  if (!isSufficient) {
    if (preferredMode === 'flight' && destination.baseTransport?.train > 0) {
      const save = transportTotal - estimateTransport(destination, 'train', adults, children);
      if (save > 0) alternatives.push({ type: 'transport', title: 'Switch from Flight to Train', estimatedSavingInr: save, description: `Estimated round-trip savings of ₹${save.toLocaleString('en-IN')}.` });
    }
    if (days >= 3) {
      const daySave = Math.round((accommodationTotal + foodTotal + localTransportTotal) / days);
      alternatives.push({ type: 'duration', title: `Shorten Trip from ${days} to ${days - 1} Days`, estimatedSavingInr: daySave, description: `Trimming 1 day saves roughly ₹${daySave.toLocaleString('en-IN')}.` });
    }
    if (['luxury', 'premium', 'resort', 'standard'].includes(input.accommodationType)) {
      const down = Math.round(baseRoom * ACC_MULT.budget);
      const save = Math.max(0, (nightlyRate - down) * rooms * nights);
      if (save > 0) alternatives.push({ type: 'accommodation', title: 'Switch to Budget Hotel or Homestay', estimatedSavingInr: save, description: `Save roughly ₹${save.toLocaleString('en-IN')} across ${nights} night(s).` });
    }
    alternatives.push({ type: 'budget', title: `Increase Budget to ₹${(Math.ceil(rawSum / 500) * 500).toLocaleString('en-IN')}`, estimatedSavingInr: 0, description: `Adding ₹${shortfallInr.toLocaleString('en-IN')} comfortably covers all preferences and an emergency buffer.` });
  }

  const lineItems = [
    { category: 'transportation', label: 'Transportation', amountInr: transportTotal, notes: `Round-trip est. via ${TRANSPORT_LABELS[preferredMode] || preferredMode}` },
    { category: 'accommodation', label: 'Accommodation', amountInr: accommodationTotal, notes: `${nights} night(s) × ${rooms} room(s) (${input.accommodationType})` },
    { category: 'food', label: 'Food', amountInr: foodTotal, notes: `${input.foodPreference.replace('_', ' ')} meals for ${travellers} traveller(s)` },
    { category: 'sightseeing', label: 'Sightseeing', amountInr: sightseeingTotal, notes: 'Entry tickets & viewpoints' },
    { category: 'activities', label: 'Activities', amountInr: activitiesTotal, notes: 'Experiences, guided walks & passes' },
    { category: 'local_transport', label: 'Local Transportation', amountInr: localTransportTotal, notes: 'Autos, cabs or local transit' },
    { category: 'shopping', label: 'Shopping Allowance', amountInr: shoppingTotal, notes: 'Local crafts & souvenirs' },
    { category: 'emergency_buffer', label: 'Emergency Buffer', amountInr: emergencyBuffer, notes: 'Safety cushion for unexpected expenses' },
  ].map((i) => ({ ...i, sharePercent: rawSum > 0 ? Number(((i.amountInr / rawSum) * 100).toFixed(1)) : 0 }));

  const selTier = HOTEL_TIERS.find((t) => t.key === input.accommodationType) || HOTEL_TIERS[2];
  const hotelRecs = [selTier, ...HOTEL_TIERS.filter((t) => t.key !== selTier.key && t.factor <= selTier.factor * 1.25)].slice(0, 4).map((tier, idx) => {
    const estPrice = Math.max(destination.scope === 'international' ? 1800 : 550, Math.round(baseRoom * tier.factor));
    return {
      id: `sample-hotel-${destination.slug}-${tier.key}`,
      name: `${destination.name} ${tier.nameSuffix} (Sample)`,
      category: tier.key,
      estimatedPricePerNightInr: estPrice,
      roomsRecommended: rooms,
      rating: tier.rating,
      location: idx === 0 ? `Central ${destination.name}` : `Near ${destination.attractions[idx % destination.attractions.length]?.area || destination.name}`,
      distanceFromAttractionsKm: Number((0.8 + idx * 0.9).toFixed(1)),
      amenities: tier.amenities,
      imageUrl: destination.imageUrl,
      fitsBudget: estPrice <= Math.round(nightlyRate * 1.15),
      lat: Number((destination.lat + (idx - 1) * 0.008).toFixed(5)),
      lng: Number((destination.lng + (idx - 1) * 0.008).toFixed(5)),
      dataSource: 'sample',
    };
  });

  const diet = DIETARY_MENUS[input.foodPreference] || DIETARY_MENUS.vegetarian;
  const restRecs = Array.from({ length: 4 }, (_, i) => {
    const sKey = styles[i % styles.length];
    const sMeta = DINING_META[sKey] || DINING_META.local;
    const suffixes = ['Kitchen', 'Dining Room', 'Terrace', 'Corner'];
    return {
      id: `sample-rest-${destination.slug}-${i + 1}`,
      name: `${destination.name} ${diet.prefix} ${suffixes[i % suffixes.length]} (Sample)`,
      cuisine: diet.cuisine,
      diningStyleLabel: sMeta.label,
      dietaryLabel: diet.label,
      estimatedMealCostInr: Math.round(sMeta.baseCost * diet.costFactor * intlScale),
      rating: Number((4.2 + (i % 5) * 0.1).toFixed(1)),
      location: `${destination.attractions[i % destination.attractions.length]?.area || destination.name}, ${destination.name}`,
      recommendedDishes: [diet.dishes[i % diet.dishes.length], diet.dishes[(i + 1) % diet.dishes.length]],
      lat: Number((destination.lat - 0.006 + i * 0.005).toFixed(5)),
      lng: Number((destination.lng + 0.004 - i * 0.004).toFixed(5)),
      dataSource: 'sample',
    };
  });

  const speeds = { bus: 48, train: 68, flight: 620, private_car: 58, rental_car: 58, self_drive: 58, bike: 46, public_transport: 45 };
  const modes = destination.scope === 'international' ? ['flight'] : ['bus', 'train', 'flight', 'private_car', 'bike'];
  if (!modes.includes(preferredMode)) modes.push(preferredMode);
  const transportOptions = modes
    .filter((m) => destination.baseTransport?.[m] > 0 || m === 'flight')
    .map((m) => {
      const estTotal = estimateTransport(destination, m, adults, children);
      return {
        mode: m,
        label: TRANSPORT_LABELS[m] || m,
        estimatedRoundTripCostInr: estTotal,
        estimatedPerPersonInr: Math.round(estTotal / travellers),
        distanceKm: destination.distanceKm,
        estimatedOneWayDurationHours: Number((destination.distanceKm / (speeds[m] || 55) + (m === 'flight' ? 2.2 : 0)).toFixed(1)),
        isSelected: m === preferredMode,
        recommendedFor: m === 'train' ? 'Best balance of budget & comfort' : m === 'bus' ? 'Widest budget connectivity' : m === 'flight' ? 'Fastest for long distances' : m === 'bike' ? 'Scenic freedom for small groups' : 'Door-to-door family flexibility',
      };
    }).sort((a, b) => a.estimatedRoundTripCostInr - b.estimatedRoundTripCostInr);

  // Build paced day-wise itinerary
  const pool = [...destination.attractions];
  let idx = 0;
  const nextAttr = () => pool[idx++ % pool.length];
  const dailyFood = Math.round(foodTotal / days);
  const dailyLocal = Math.round(localTransportTotal / days);
  const isRelaxed = styleSet.has('relaxed');
  const pLabel = TRANSPORT_LABELS[preferredMode] || preferredMode;
  const baseDate = input.startDate ? new Date(input.startDate) : null;

  const itinerary = [];
  for (let day = 1; day <= days; day++) {
    const date = baseDate && !Number.isNaN(baseDate.getTime()) ? new Date(baseDate.getTime() + (day - 1) * 86400000).toISOString().slice(0, 10) : null;
    const activities = [];
    let theme = '';
    let restNote = '';

    if (day === 1) {
      const a1 = nextAttr();
      const rL = restRecs[0];
      const rD = restRecs[1];
      theme = days === 1 ? `Essential ${destination.name} Day Trip` : 'Arrival & Gentle First Impressions';
      restNote = 'Light Day 1 schedule so you recover from transit without rushing.';
      activities.push(
        { timeSlot: '10:00 AM', title: `Travel & Arrival in ${destination.name}`, activityType: 'travel', locationName: `${destination.name} Hub`, description: `Arrive via ${pLabel} and transfer comfortably to your stay.`, travelTimeMinutes: 35, transportMode: pLabel, foodRecommendation: 'Hydration & light snack', estimatedCostInr: Math.round(dailyLocal * 0.4), lat: destination.lat, lng: destination.lng },
        { timeSlot: '12:00 PM', title: `Check-in: ${hotelRecs[0].name}`, activityType: 'checkin', locationName: hotelRecs[0].location, description: 'Drop bags, freshen up, and take a 30–45 minute rest break.', travelTimeMinutes: 20, transportMode: 'Auto / Cab', foodRecommendation: null, estimatedCostInr: 0, lat: hotelRecs[0].lat, lng: hotelRecs[0].lng },
        { timeSlot: '01:15 PM', title: `Lunch at ${rL.name}`, activityType: 'meal', locationName: rL.location, description: `${rL.dietaryLabel} · ${rL.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rL.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.45), lat: rL.lat, lng: rL.lng },
        { timeSlot: '04:00 PM', title: a1.name, activityType: a1.type, locationName: a1.area, description: `Easy nearby sightseeing to get oriented with ${destination.name}.`, travelTimeMinutes: 20, transportMode: 'Local cab / Walk', foodRecommendation: 'Evening tea nearby', estimatedCostInr: Math.round(a1.cost * travellers) + Math.round(dailyLocal * 0.3), lat: a1.lat, lng: a1.lng },
        { timeSlot: '07:30 PM', title: `Dinner at ${rD.name}`, activityType: 'meal', locationName: rD.location, description: `${rD.dietaryLabel} · ${rD.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rD.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.55), lat: rD.lat, lng: rD.lng }
      );
    } else if (day === days) {
      const aF = nextAttr();
      const rB = restRecs[day % restRecs.length];
      const rL = restRecs[(day + 1) % restRecs.length];
      theme = 'Slow Morning, Final Views & Departure';
      restNote = 'Comfortable buffer time for checkout and return transit.';
      activities.push(
        { timeSlot: '08:00 AM', title: `Breakfast at ${rB.name}`, activityType: 'meal', locationName: rB.location, description: `${rB.dietaryLabel} · Relaxed morning meal before packing.`, travelTimeMinutes: 10, transportMode: 'Walk / Stay', foodRecommendation: rB.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.35), lat: rB.lat, lng: rB.lng },
        { timeSlot: '09:30 AM', title: aF.name, activityType: aF.type, locationName: aF.area, description: 'Unrushed final sightseeing and photo stop before checkout.', travelTimeMinutes: 20, transportMode: 'Auto / Local cab', foodRecommendation: null, estimatedCostInr: Math.round(aF.cost * travellers), lat: aF.lat, lng: aF.lng },
        { timeSlot: '11:30 AM', title: 'Hotel Checkout & Local Stroll', activityType: 'checkout', locationName: hotelRecs[0].location, description: 'Complete checkout and pick up local keepsakes if desired.', travelTimeMinutes: 15, transportMode: 'Walk', foodRecommendation: null, estimatedCostInr: Math.round(dailyLocal * 0.3), lat: destination.lat, lng: destination.lng },
        { timeSlot: '01:00 PM', title: `Farewell Lunch at ${rL.name}`, activityType: 'meal', locationName: rL.location, description: `${rL.dietaryLabel} · ${rL.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Auto / Cab', foodRecommendation: rL.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.45), lat: rL.lat, lng: rL.lng },
        { timeSlot: '03:30 PM', title: `Return Journey via ${pLabel}`, activityType: 'travel', locationName: `${destination.name} Hub`, description: 'Head back with 60–90 min buffer before departure.', travelTimeMinutes: 35, transportMode: pLabel, foodRecommendation: 'Carry light travel snacks', estimatedCostInr: Math.round(dailyLocal * 0.45), lat: destination.lat, lng: destination.lng }
      );
    } else {
      const aM = nextAttr();
      const aA = nextAttr();
      const rB = restRecs[day % restRecs.length];
      const rL = restRecs[(day + 1) % restRecs.length];
      const rD = restRecs[(day + 2) % restRecs.length];
      const hidden = (styleSet.has('less_crowded') || day % 3 === 0) ? destination.hiddenPlaces[(day - 2) % destination.hiddenPlaces.length] : null;
      theme = hidden ? `Hidden Gems & ${aM.area}` : `${aM.area} & ${aA.area} Exploration`;
      restNote = isRelaxed ? 'Includes a 2-hour midday rest break so the day stays restorative.' : 'Balanced morning & afternoon rhythm with travel buffers.';
      activities.push(
        { timeSlot: '08:00 AM', title: `Breakfast at ${rB.name}`, activityType: 'meal', locationName: rB.location, description: `${rB.dietaryLabel} · ${rB.recommendedDishes[0]}`, travelTimeMinutes: 10, transportMode: 'Walk / Stay', foodRecommendation: rB.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.25), lat: rB.lat, lng: rB.lng },
        { timeSlot: '09:30 AM', title: aM.name, activityType: aM.type, locationName: aM.area, description: `Arrive early for quieter views (~${aM.durationHrs} hrs).`, travelTimeMinutes: 25, transportMode: 'Local cab / Transit', foodRecommendation: null, estimatedCostInr: Math.round(aM.cost * travellers) + Math.round(dailyLocal * 0.4), lat: aM.lat, lng: aM.lng },
        { timeSlot: '01:00 PM', title: `Lunch at ${rL.name}`, activityType: 'meal', locationName: rL.location, description: `${rL.dietaryLabel} · ${rL.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Auto / Walk', foodRecommendation: rL.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.35), lat: rL.lat, lng: rL.lng },
        { timeSlot: '02:30 PM', title: isRelaxed ? 'Midday Rest & Unwind Time' : 'Free Time & Short Café Pause', activityType: 'leisure', locationName: hotelRecs[0].location, description: 'Recharge at your stay or enjoy a quiet local tea/coffee before evening outings.', travelTimeMinutes: 15, transportMode: 'Walk', foodRecommendation: 'Regional tea or coffee', estimatedCostInr: 0, lat: destination.lat, lng: destination.lng },
        { timeSlot: '04:30 PM', title: hidden ? `${hidden} (Quiet Local Spot)` : aA.name, activityType: hidden ? 'sightseeing' : aA.type, locationName: hidden ? destination.name : aA.area, description: hidden ? `Less-crowded viewpoint near ${destination.name} ideal for calm golden-hour views.` : 'Enjoy relaxed golden-hour exploration.', travelTimeMinutes: 25, transportMode: 'Local cab / Auto', foodRecommendation: null, estimatedCostInr: hidden ? Math.round(dailyLocal * 0.35) : Math.round(aA.cost * travellers) + Math.round(dailyLocal * 0.35), lat: aA.lat, lng: aA.lng },
        { timeSlot: '07:45 PM', title: `Dinner at ${rD.name}`, activityType: 'meal', locationName: rD.location, description: `${rD.dietaryLabel} · ${rD.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rD.recommendedDishes[1] || rD.recommendedDishes[0], estimatedCostInr: Math.round(dailyFood * 0.4), lat: rD.lat, lng: rD.lng }
      );
    }

    itinerary.push({
      dayNumber: day,
      date,
      theme,
      restNote,
      estimatedDayCostInr: activities.reduce((s, a) => s + (a.estimatedCostInr || 0), 0),
      activities,
    });
  }

  return {
    title: `${days}-Day ${destination.name} ${input.groupType ? input.groupType.charAt(0).toUpperCase() + input.groupType.slice(1) : ''} Plan`.replace(/\s+/g, ' '),
    generatedLocally: true,
    destination: {
      id: destination.id, slug: destination.slug, name: destination.name,
      stateOrRegion: destination.stateOrRegion, country: destination.country, scope: destination.scope,
      imageUrl: destination.imageUrl, bestSeason: destination.bestSeason, shortDescription: destination.shortDescription,
      lat: destination.lat, lng: destination.lng, rating: destination.rating, hiddenPlaces: destination.hiddenPlaces,
      categories: destination.categories,
    },
    preferences: { ...input, durationDays: days },
    budget: {
      totalBudgetInr: totalBudget,
      budgetBasis: input.budgetBasis || 'total',
      estimatedTotalInr: rawSum,
      remainingBudgetInr,
      shortfallInr,
      isSufficient,
      costPerPersonInr: Math.round(rawSum / travellers),
      dailyAverageInr: Math.round(rawSum / days),
      roomsNeeded: rooms,
      nights,
      travellers,
      nightlyRateEstInr: nightlyRate,
      lineItems,
      optimizedNotes: [
        'Generated in local preview mode (install Node.js to run the full Express + PostgreSQL + Redis backend).',
        ...optimizedNotes,
      ],
      alternatives,
      dataNotice: 'All costs are realistic planning estimates, not live ticket, hotel, or booking quotes.',
    },
    itinerary,
    hotels: {
      dataSource: 'sample',
      disclaimer: 'Sample / estimated hotel recommendations shown in preview mode. Prices and ratings are illustrative planning estimates — no live booking links.',
      recommendations: hotelRecs,
    },
    restaurants: {
      dietaryPolicy: diet.label,
      dataSource: 'sample',
      disclaimer: `Sample dining suggestions filtered for ${diet.label}. Always confirm kitchen preparation directly when ordering.`,
      recommendations: restRecs,
    },
    transport: {
      dataSource: 'estimated',
      disclaimer: 'Estimated round-trip fares only. Live schedules and ticket availability require a connected transport API.',
      selectedMode: preferredMode,
      options: transportOptions,
    },
    generatedAt: new Date().toISOString(),
  };
}
