'use strict';

/**
 * YatraSetu Hotel, Restaurant & Transport Recommendation Service.
 * - Strictly enforces dietary restrictions (e.g., Jain never gets onion/garlic/non-veg).
 * - Clearly labels ALL entries as sample/estimated when live external APIs are unconfigured.
 */

const { TRANSPORT_LABELS, estimateTransportTotal } = require('./budget.service');

const HOTEL_TIERS = [
  { key: 'hostel', nameSuffix: 'Backpacker Hostel & Dorms', factor: 0.48, rating: 4.3, amenities: ['Free Wi-Fi', 'Lockers', 'Common Lounge', 'RO Water'] },
  { key: 'camping', nameSuffix: 'Scenic Nature Camp', factor: 0.55, rating: 4.4, amenities: ['Tented Stay', 'Bonfire Area', 'Guided Walk', 'Breakfast'] },
  { key: 'budget', nameSuffix: 'Comfort Budget Inn', factor: 0.72, rating: 4.2, amenities: ['Free Wi-Fi', 'Clean AC/Fan Rooms', '24h Reception', 'Hot Water'] },
  { key: 'homestay', nameSuffix: 'Local Heritage Homestay', factor: 0.85, rating: 4.7, amenities: ['Home-style Meals', 'Free Wi-Fi', 'Host Guidance', 'Terrace'] },
  { key: 'standard', nameSuffix: 'Grand Horizon Hotel', factor: 1.15, rating: 4.4, amenities: ['Breakfast Included', 'Wi-Fi', 'Room Service', 'Parking'] },
  { key: 'resort', nameSuffix: 'Emerald Valley Resort', factor: 1.65, rating: 4.6, amenities: ['Pool', 'Garden Views', 'In-house Dining', 'Spa Access'] },
  { key: 'premium', nameSuffix: 'Crestline Boutique Suites', factor: 1.9, rating: 4.7, amenities: ['City/Hill Views', 'Fitness Center', 'Airport Shuttle', 'Breakfast'] },
  { key: 'luxury', nameSuffix: 'Royal Meridian Sanctuary', factor: 3.1, rating: 4.9, amenities: ['Infinity Pool', 'Concierge', 'Fine Dining', 'Private Balcony'] },
];

const HOTEL_TIER_MAP = new Map(HOTEL_TIERS.map((t) => [t.key, t]));

function recommendHotels(destination, input, budgetResult) {
  const requested = input.accommodationType || 'budget';
  const maxNightly = budgetResult.nightlyRateEstInr || Math.round(destination.dailyBudgetMid * 0.55);

  const selectedTier = HOTEL_TIER_MAP.get(requested) || HOTEL_TIERS[2];
  const candidateTiers = [
    selectedTier,
    ...HOTEL_TIERS.filter((t) => t.key !== requested && t.factor <= selectedTier.factor * 1.25),
  ].slice(0, 4);

  const baseRate = destination.dailyBudgetMid * 0.55;

  return {
    dataSource: 'sample',
    disclaimer: 'Sample / estimated hotel recommendations shown because live hotel API integration is not configured. Prices, ratings, and availability are illustrative planning estimates only — no live booking links are generated.',
    recommendations: candidateTiers.map((tier, idx) => {
      const estPrice = Math.max(
        destination.scope === 'international' ? 1800 : 550,
        Math.round(baseRate * tier.factor)
      );
      const withinTarget = estPrice <= Math.round(maxNightly * 1.15);
      return {
        id: `sample-hotel-${destination.slug}-${tier.key}`,
        name: `${destination.name} ${tier.nameSuffix} (Sample)`,
        category: tier.key,
        estimatedPricePerNightInr: estPrice,
        roomsRecommended: budgetResult.roomsNeeded,
        rating: tier.rating,
        isSampleRating: true,
        location: idx === 0 ? `Central ${destination.name}` : `Near ${destination.attractions[idx % destination.attractions.length]?.area || destination.name}`,
        distanceFromAttractionsKm: Number((0.8 + idx * 0.9).toFixed(1)),
        amenities: tier.amenities,
        imageUrl: destination.imageUrl,
        fitsBudget: withinTarget,
        lat: Number((destination.lat + (idx - 1) * 0.008).toFixed(5)),
        lng: Number((destination.lng + (idx - 1) * 0.008).toFixed(5)),
        dataSource: 'sample',
      };
    }),
  };
}

// Strict dietary-compliant meal & sample restaurant builder
const DIETARY_MENUS = {
  jain: {
    label: 'Jain (100% Sattvic, Root-Free & Pure Veg)',
    dishes: ['Jain Dal Tadka & Phulka', 'Paneer Lababdar (Jain)', 'Sabudana Khichdi', 'Jain Vegetable Pulao', 'Sattvic Thali'],
    cuisine: 'Pure Veg & Jain Sattvic',
    costFactor: 1.0,
    prefix: 'Sattvic Jain Bhojanalaya',
  },
  pure_veg: {
    label: 'Pure Vegetarian',
    dishes: ['Regional Veg Thali', 'Masala Dosa & Filter Coffee', 'Paneer Tikka Masala', 'Jeera Rice & Dal Fry', 'Fresh Fruit Bowl'],
    cuisine: 'Pure Vegetarian Indian',
    costFactor: 0.95,
    prefix: 'Pure Veg Rasoi',
  },
  vegetarian: {
    label: 'Vegetarian',
    dishes: ['Artisan Veg Thali', 'Seasonal Vegetable Curry', 'Hummus & Flatbread Bowl', 'Stuffed Paratha & Curd', 'Millet Khichdi'],
    cuisine: 'Vegetarian & Regional',
    costFactor: 1.0,
    prefix: 'Green Leaf Kitchen',
  },
  vegan: {
    label: 'Vegan (Plant-Based, Dairy-Free)',
    dishes: ['Coconut Chickpea Curry', 'Tofu Grain Bowl', 'Millet & Roasted Veg Salad', 'Plant-based Smoothie Bowl', 'Spiced Lentil Soup'],
    cuisine: 'Plant-Based & Vegan',
    costFactor: 1.12,
    prefix: 'Earth Bowl Vegan Café',
  },
  non_veg: {
    label: 'Non-Vegetarian',
    dishes: ['Local Grilled Specialties', 'Signature Regional Curry & Rice', 'Fresh Catch Platter', 'Spiced Chicken Roll', 'Traditional Thali'],
    cuisine: 'Regional Multi-Cuisine',
    costFactor: 1.18,
    prefix: 'Heritage Spice House',
  },
  no_preference: {
    label: 'All Cuisines',
    dishes: ['Chef Seasonal Thali', 'Local Street Favorites', 'Regional Rice & Curry', 'Grilled Platter', 'Artisan Café Lunch'],
    cuisine: 'Local & Multi-Cuisine',
    costFactor: 1.05,
    prefix: 'Central Courtyard Diner',
  },
};

const DINING_META = {
  street_food: { label: 'Street Food', baseCost: 120 },
  local: { label: 'Local Restaurants', baseCost: 220 },
  budget: { label: 'Budget Restaurants', baseCost: 260 },
  hotel_meals: { label: 'Hotel Meals', baseCost: 420 },
  premium: { label: 'Premium Dining', baseCost: 780 },
};

function recommendRestaurants(destination, input) {
  const dietKey = input.foodPreference || 'vegetarian';
  const diet = DIETARY_MENUS[dietKey] || DIETARY_MENUS.vegetarian;
  const styles = Array.isArray(input.diningStyles) && input.diningStyles.length > 0 ? input.diningStyles : ['local', 'budget'];
  const intlScale = destination.scope === 'international' ? 2.1 : 1;

  const list = [];
  for (let i = 0; i < Math.max(4, styles.length); i++) {
    const styleKey = styles[i % styles.length];
    const styleMeta = DINING_META[styleKey] || DINING_META.local;
    const avgCost = Math.round(styleMeta.baseCost * diet.costFactor * intlScale);
    const area = destination.attractions[i % destination.attractions.length]?.area || destination.name;
    const suffixNames = ['Kitchen', 'Dining Room', 'Terrace', 'Corner', 'Bistro'];

    list.push({
      id: `sample-rest-${destination.slug}-${i + 1}`,
      name: `${destination.name} ${diet.prefix.split(' ')[0]} ${suffixNames[i % suffixNames.length]} (Sample)`,
      cuisine: diet.cuisine,
      diningStyle: styleKey,
      diningStyleLabel: styleMeta.label,
      dietaryCompliance: dietKey,
      dietaryLabel: diet.label,
      estimatedMealCostInr: avgCost,
      rating: Number((4.2 + ((i * 2) % 6) * 0.1).toFixed(1)),
      isSampleRating: true,
      location: `${area}, ${destination.name}`,
      recommendedDishes: [diet.dishes[i % diet.dishes.length], diet.dishes[(i + 1) % diet.dishes.length]],
      lat: Number((destination.lat - 0.006 + i * 0.005).toFixed(5)),
      lng: Number((destination.lng + 0.004 - i * 0.004).toFixed(5)),
      dataSource: 'sample',
    });
  }

  return {
    dietaryPolicy: diet.label,
    dataSource: 'sample',
    disclaimer: `Sample / estimated dining suggestions strictly filtered for ${diet.label}. Always confirm kitchen preparation (especially for Jain / allergy needs) when ordering.`,
    recommendations: list,
  };
}

function compareTransportOptions(destination, input) {
  const adults = Math.max(1, Number(input.adults) || 1);
  const children = Math.max(0, Number(input.children) || 0);
  const selectedMode = input.preferredTransport || 'train';
  const dist = destination.distanceKm || 450;

  const modesToCompare = destination.scope === 'international'
    ? ['flight']
    : ['bus', 'train', 'flight', 'private_car', 'bike'];

  // Ensure user's preferred mode is always visible in comparison
  if (!modesToCompare.includes(selectedMode)) {
    modesToCompare.push(selectedMode);
  }

  const speedKmh = {
    bus: 48,
    train: 68,
    flight: 620,
    private_car: 58,
    rental_car: 58,
    self_drive: 58,
    bike: 46,
    public_transport: 45,
  };

  const options = modesToCompare
    .filter((mode) => {
      if (destination.scope === 'international') return mode === 'flight';
      const val = destination.baseTransport?.[mode];
      return val && val > 0;
    })
    .map((mode) => {
      const estTotal = estimateTransportTotal(destination, mode, adults, children);
      const oneWayHours = mode === 'flight'
        ? Number((dist / speedKmh[mode] + 2.2).toFixed(1)) // includes airport buffer
        : Number((dist / (speedKmh[mode] || 55)).toFixed(1));
      return {
        mode,
        label: TRANSPORT_LABELS[mode] || mode,
        estimatedRoundTripCostInr: estTotal,
        estimatedPerPersonInr: Math.round(estTotal / (adults + children)),
        distanceKm: dist,
        estimatedOneWayDurationHours: oneWayHours,
        isSelected: mode === selectedMode,
        recommendedFor:
          mode === 'train'
            ? 'Best balance of budget & comfort'
            : mode === 'bus'
              ? 'Widest budget connectivity'
              : mode === 'flight'
                ? 'Fastest for long distances'
                : mode === 'bike'
                  ? 'Scenic freedom for small groups'
                  : 'Door-to-door flexibility for families',
        liveAvailabilityAvailable: false,
        dataSource: 'estimated',
      };
    })
    .sort((a, b) => a.estimatedRoundTripCostInr - b.estimatedRoundTripCostInr);

  return {
    dataSource: 'estimated',
    disclaimer: 'Estimated round-trip fares only. Live ticket availability, train schedules, and real-time flight fares require a connected transport booking API.',
    selectedMode,
    options,
  };
}

module.exports = { recommendHotels, recommendRestaurants, compareTransportOptions, DIETARY_MENUS };
