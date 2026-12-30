/**
 * YatraSetu Client-Side Reference Catalog (Fallback for offline / static browsing).
 * Clearly marked as sample/estimated planning data.
 */

export const LOCAL_CATEGORIES = [
  { slug: 'beaches', name: 'Beaches', shortName: 'Beaches', description: 'Sunlit coastlines and turquoise coves.', imageUrl: '/assets/images/cat-beaches.jpg' },
  { slug: 'mountains', name: 'Mountains and Hills', shortName: 'Mountains', description: 'Misty peaks, pine valleys and alpine air.', imageUrl: '/assets/images/cat-mountains.jpg' },
  { slug: 'forests', name: 'Forests and Jungles', shortName: 'Forests', description: 'Emerald canopies and peaceful retreats.', imageUrl: '/assets/images/cat-forests.jpg' },
  { slug: 'historical', name: 'Historical Places', shortName: 'Historical Places', description: 'Forts, palaces and heritage stories.', imageUrl: '/assets/images/cat-historical.jpg' },
  { slug: 'deserts', name: 'Deserts', shortName: 'Deserts', description: 'Golden dunes and star-filled camps.', imageUrl: '/assets/images/cat-deserts.jpg' },
  { slug: 'adventure', name: 'Adventure', shortName: 'Adventure', description: 'Trekking, rafting and scenic thrills.', imageUrl: '/assets/images/cat-adventure.jpg' },
  { slug: 'spiritual', name: 'Religious and Spiritual', shortName: 'Spiritual Places', description: 'Sacred ghats, temples and mindful calm.', imageUrl: '/assets/images/cat-spiritual.jpg' },
  { slug: 'wildlife', name: 'Wildlife and National Parks', shortName: 'Wildlife', description: 'Safaris and biodiversity sanctuaries.', imageUrl: '/assets/images/cat-forests.jpg' },
  { slug: 'lakes', name: 'Lakes and Waterfalls', shortName: 'Lakes & Waterfalls', description: 'Tranquil watersides and cascading falls.', imageUrl: '/assets/images/cat-forests.jpg' },
  { slug: 'romantic', name: 'Romantic Destinations', shortName: 'Romantic', description: 'Scenic hideaways and sunset walks.', imageUrl: '/assets/images/cat-beaches.jpg' },
  { slug: 'city', name: 'City Exploration', shortName: 'City Exploration', description: 'Walkable districts and local cafes.', imageUrl: '/assets/images/cat-historical.jpg' },
  { slug: 'cultural', name: 'Cultural Experiences', shortName: 'Cultural', description: 'Crafts, festivals and food heritage.', imageUrl: '/assets/images/cat-deserts.jpg' },
  { slug: 'snow', name: 'Snow Destinations', shortName: 'Snow', description: 'Winter passes and mountain chalets.', imageUrl: '/assets/images/cat-mountains.jpg' },
  { slug: 'islands', name: 'Island Destinations', shortName: 'International Destinations', description: 'Coral lagoons and island escapes.', imageUrl: '/assets/images/cat-international.jpg' },
];

export const LOCAL_DESTINATIONS = [
  { slug: 'manali', name: 'Manali', stateOrRegion: 'Himachal Pradesh', country: 'India', scope: 'domestic', shortDescription: 'Snow-draped valleys, pine trails, riverside cafes and Himalayan adventure.', imageUrl: '/assets/images/cat-mountains.jpg', dailyBudgetMin: 1700, rating: 4.7, bestSeason: 'Oct – Jun', categories: ['mountains', 'adventure', 'snow', 'romantic'], isFeatured: true },
  { slug: 'rishikesh', name: 'Rishikesh', stateOrRegion: 'Uttarakhand', country: 'India', scope: 'domestic', shortDescription: 'Sacred Ganga ghats, yoga retreats, river rafting and Himalayan foothills.', imageUrl: '/assets/images/cat-spiritual.jpg', dailyBudgetMin: 1150, rating: 4.6, bestSeason: 'Sep – Apr', categories: ['spiritual', 'adventure', 'mountains'], isFeatured: true },
  { slug: 'goa', name: 'Goa', stateOrRegion: 'Goa', country: 'India', scope: 'domestic', shortDescription: 'Golden beaches, Portuguese heritage lanes, coastal sunsets and vibrant cafes.', imageUrl: '/assets/images/cat-beaches.jpg', dailyBudgetMin: 1900, rating: 4.6, bestSeason: 'Nov – Feb', categories: ['beaches', 'romantic', 'cultural'], isFeatured: true },
  { slug: 'jaipur', name: 'Jaipur', stateOrRegion: 'Rajasthan', country: 'India', scope: 'domestic', shortDescription: 'Royal sandstone forts, bustling bazaars, palaces and rich Rajasthani heritage.', imageUrl: '/assets/images/cat-historical.jpg', dailyBudgetMin: 1500, rating: 4.7, bestSeason: 'Oct – Mar', categories: ['historical', 'cultural', 'city'], isFeatured: true },
  { slug: 'munnar', name: 'Munnar & Wayanad Hills', stateOrRegion: 'Kerala', country: 'India', scope: 'domestic', shortDescription: 'Emerald tea estates, misty forest waterfalls and calm wildlife sanctuaries.', imageUrl: '/assets/images/cat-forests.jpg', dailyBudgetMin: 1650, rating: 4.8, bestSeason: 'Sep – Mar', categories: ['forests', 'mountains', 'wildlife'], isFeatured: true },
  { slug: 'bali', name: 'Bali', stateOrRegion: 'Bali', country: 'Indonesia', scope: 'international', shortDescription: 'Emerald rice terraces, cliffside temples, island coves and wellness retreats.', imageUrl: '/assets/images/cat-international.jpg', dailyBudgetMin: 3600, rating: 4.8, bestSeason: 'Apr – Oct', categories: ['islands', 'beaches', 'romantic'], isFeatured: true },
  { slug: 'jaisalmer', name: 'Jaisalmer', stateOrRegion: 'Rajasthan', country: 'India', scope: 'domestic', shortDescription: 'Golden sandstone living fort, serene desert dunes and starlit camp nights.', imageUrl: '/assets/images/cat-deserts.jpg', dailyBudgetMin: 1600, rating: 4.6, bestSeason: 'Oct – Feb', categories: ['deserts', 'historical'], isFeatured: false },
  { slug: 'dubai', name: 'Dubai', stateOrRegion: 'Dubai', country: 'United Arab Emirates', scope: 'international', shortDescription: 'Futuristic skyline, desert safaris, waterfront souks and world-class dining.', imageUrl: '/assets/images/dest-dubai.jpg', dailyBudgetMin: 5600, rating: 4.7, bestSeason: 'Nov – Mar', categories: ['city', 'deserts', 'adventure'], isFeatured: false },
  { slug: 'interlaken', name: 'Interlaken & Alps', stateOrRegion: 'Bernese Oberland', country: 'Switzerland', scope: 'international', shortDescription: 'Turquoise alpine lakes, glacier railways and storybook mountain villages.', imageUrl: '/assets/images/dest-interlaken.jpg', dailyBudgetMin: 11200, rating: 4.9, bestSeason: 'May – Sep', categories: ['mountains', 'snow', 'lakes'], isFeatured: false },
];

export const DEMO_REVIEWS = [
  { authorName: 'Aarav Mehta', authorLabel: 'Demo Testimonial · Solo Traveller', rating: 5, comment: 'YatraSetu stretched a ₹12,000 budget into a calm 4-day Rishikesh plan with realistic rest time, honest transport comparisons, and zero surprise costs.', isDemo: true },
  { authorName: 'Priya & Rohan Nair', authorLabel: 'Demo Testimonial · Couple', rating: 5, comment: 'Most planners pack too much into a single day. Having a paced schedule with an emergency buffer already reserved made our trip genuinely relaxing.', isDemo: true },
  { authorName: 'Meera Kulkarni', authorLabel: 'Demo Testimonial · Family Planner', rating: 5, comment: 'Strict Jain and pure-veg restaurant filtering gave our family total confidence while planning Jaipur without worrying about dietary mismatches.', isDemo: true },
];
