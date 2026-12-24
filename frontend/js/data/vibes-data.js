/**
 * TRIPZEN Interactive "Explore By Vibes" Data Structure
 * 10 unique categories, each with category-matched India & International region images
 * and distinct India & International destination collections.
 */

export const VIBE_CATEGORIES = [
  {
    id: 'beaches',
    title: 'Beaches',
    subtitle: 'Coastlines & Coves',
    description: 'Discover tropical coastlines, hidden coves and unforgettable seaside escapes.',
    image: './assets/images/cat-beaches.jpg',
    indiaImage: './assets/images/cat-beaches.jpg',
    internationalImage: './assets/images/cat-international.jpg',
    destinations: {
      india: [
        { slug: 'goa', name: 'Goa', location: 'Goa, India', bestTime: 'Nov – Feb', budget: 1900, image: './assets/images/cat-beaches.jpg', description: 'Golden beaches, Portuguese heritage lanes in Fontainhas, coastal sunsets and vibrant cafes.' },
        { slug: 'andaman', name: 'Andaman Islands', location: 'Andaman & Nicobar, India', bestTime: 'Nov – Apr', budget: 3200, image: './assets/images/cat-international.jpg', description: 'Crystal coral lagoons, Radhanagar Beach sunsets and calm island ferry hopping.' },
        { slug: 'varkala', name: 'Varkala', location: 'Kerala, India', bestTime: 'Oct – Mar', budget: 1600, image: './assets/images/cat-forests.jpg', description: 'Dramatic red laterite cliffs overlooking the Arabian Sea with peaceful cliffside cafes.' },
        { slug: 'gokarna', name: 'Gokarna', location: 'Karnataka, India', bestTime: 'Oct – Mar', budget: 1400, image: './assets/images/cat-spiritual.jpg', description: 'Laid-back crescent coves, scenic beach treks and quiet coastal temple charm.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: './assets/images/cat-international.jpg', description: 'Emerald rice terraces, Uluwatu ocean cliffs, island coves and wellness retreats.' },
        { slug: 'maldives', name: 'Maldives', location: 'Maldives', bestTime: 'Nov – Apr', budget: 9500, image: './assets/images/cat-beaches.jpg', description: 'Turquoise atolls, coral reefs and tranquil overwater island horizons.' },
        { slug: 'santorini', name: 'Santorini', location: 'Greece', bestTime: 'May – Oct', budget: 8800, image: './assets/images/dest-interlaken.jpg', description: 'Iconic whitewashed cliffside villages overlooking the deep-blue Aegean Sea.' },
      ],
    },
  },
  {
    id: 'mountains',
    title: 'Mountains',
    subtitle: 'Valleys & Alpine Air',
    description: 'Snow-draped Himalayan ridges, pine-scented trails and crisp high-altitude mornings.',
    image: './assets/images/cat-mountains.jpg',
    indiaImage: './assets/images/cat-mountains.jpg',
    internationalImage: './assets/images/dest-interlaken.jpg',
    destinations: {
      india: [
        { slug: 'manali', name: 'Manali', location: 'Himachal Pradesh, India', bestTime: 'Oct – Jun', budget: 1700, image: './assets/images/cat-mountains.jpg', description: 'Snow-draped valleys, pine trails, riverside cafes and Himalayan adventure.' },
        { slug: 'munnar', name: 'Munnar Hills', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: './assets/images/cat-forests.jpg', description: 'Mist-wrapped tea estates, cool cloud ridges and tranquil Western Ghats views.' },
        { slug: 'rishikesh', name: 'Rishikesh Foothills', location: 'Uttarakhand, India', bestTime: 'Sep – Apr', budget: 1150, image: './assets/images/cat-spiritual.jpg', description: 'Himalayan foothills meeting the sacred Ganga with serene sunrise viewpoints.' },
      ],
      international: [
        { slug: 'interlaken', name: 'Interlaken & Alps', location: 'Bernese Oberland, Switzerland', bestTime: 'May – Sep', budget: 11200, image: './assets/images/dest-interlaken.jpg', description: 'Turquoise Lake Brienz, glacier railways and storybook Swiss alpine villages.' },
        { slug: 'zermatt', name: 'Zermatt', location: 'Valais, Switzerland', bestTime: 'Jun – Sep', budget: 12500, image: './assets/images/cat-mountains.jpg', description: 'Car-free alpine village beneath the iconic Matterhorn peak.' },
      ],
    },
  },
  {
    id: 'forests',
    title: 'Forests',
    subtitle: 'Falls & Nature Trails',
    description: 'Dense emerald canopies, cascading waterfalls and restorative wilderness lodges.',
    image: './assets/images/cat-forests.jpg',
    indiaImage: './assets/images/cat-forests.jpg',
    internationalImage: './assets/images/cat-international.jpg',
    destinations: {
      india: [
        { slug: 'munnar', name: 'Munnar & Wayanad', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: './assets/images/cat-forests.jpg', description: 'Emerald tea estates, misty forest waterfalls and calm wildlife sanctuaries.' },
        { slug: 'jim-corbett', name: 'Jim Corbett', location: 'Uttarakhand, India', bestTime: 'Nov – Jun', budget: 1850, image: './assets/images/cat-mountains.jpg', description: 'Sal forest jeep safaris, Kosi river valleys and peaceful jungle lodges.' },
      ],
      international: [
        { slug: 'bali', name: 'Ubud Rainforest', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: './assets/images/cat-international.jpg', description: 'Lush jungle valleys, hidden waterfalls and serene rice-terrace trails.' },
        { slug: 'black-forest', name: 'Black Forest', location: 'Baden-Württemberg, Germany', bestTime: 'May – Oct', budget: 8200, image: './assets/images/dest-interlaken.jpg', description: 'Dense evergreen trails, alpine lakes and traditional timbered villages.' },
      ],
    },
  },
  {
    id: 'historical',
    title: 'Historical Places',
    subtitle: 'Forts & Heritage',
    description: 'Royal sandstone fortresses, palace courtyards and centuries of living architecture.',
    image: './assets/images/cat-historical.jpg',
    indiaImage: './assets/images/cat-historical.jpg',
    internationalImage: './assets/images/dest-dubai.jpg',
    destinations: {
      india: [
        { slug: 'jaipur', name: 'Jaipur', location: 'Rajasthan, India', bestTime: 'Oct – Mar', budget: 1500, image: './assets/images/cat-historical.jpg', description: 'Royal sandstone forts, bustling bazaars, palaces and rich Rajasthani heritage.' },
        { slug: 'jaisalmer', name: 'Jaisalmer Fort', location: 'Rajasthan, India', bestTime: 'Oct – Feb', budget: 1600, image: './assets/images/cat-deserts.jpg', description: 'Golden living fort, carved havelis and timeless Thar Desert heritage.' },
        { slug: 'varanasi', name: 'Varanasi Heritage', location: 'Uttar Pradesh, India', bestTime: 'Oct – Mar', budget: 1100, image: './assets/images/cat-spiritual.jpg', description: 'Ancient riverfront ghats, Sarnath stupas and classical handloom quarters.' },
      ],
      international: [
        { slug: 'dubai', name: 'Al Fahidi & Old Dubai', location: 'Dubai, UAE', bestTime: 'Nov – Mar', budget: 5600, image: './assets/images/dest-dubai.jpg', description: 'Wind-tower heritage lanes, abra creek crossings and modern skyline contrast.' },
        { slug: 'rome', name: 'Rome', location: 'Italy', bestTime: 'Apr – Jun', budget: 9200, image: './assets/images/cat-historical.jpg', description: 'Classical amphitheatres, Renaissance piazzas and timeless European history.' },
      ],
    },
  },
  {
    id: 'deserts',
    title: 'Deserts',
    subtitle: 'Golden Dunes & Camps',
    description: 'Warm sunset ridges, starlit desert camps and vibrant sandstone towns.',
    image: './assets/images/cat-deserts.jpg',
    indiaImage: './assets/images/cat-deserts.jpg',
    internationalImage: './assets/images/dest-dubai.jpg',
    destinations: {
      india: [
        { slug: 'jaisalmer', name: 'Jaisalmer', location: 'Rajasthan, India', bestTime: 'Oct – Feb', budget: 1600, image: './assets/images/cat-deserts.jpg', description: 'Golden sandstone living fort, serene desert dunes and starlit camp nights.' },
        { slug: 'jaipur', name: 'Jaipur & Amber', location: 'Rajasthan, India', bestTime: 'Oct – Mar', budget: 1500, image: './assets/images/cat-historical.jpg', description: 'Aravalli desert-edge forts, stepwells and royal Rajasthani hospitality.' },
      ],
      international: [
        { slug: 'dubai', name: 'Dubai Desert & Skyline', location: 'Dubai, UAE', bestTime: 'Nov – Mar', budget: 5600, image: './assets/images/dest-dubai.jpg', description: 'Lahbab golden dune safaris paired with futuristic waterfront architecture.' },
        { slug: 'wadi-rum', name: 'Wadi Rum', location: 'Jordan', bestTime: 'Mar – May', budget: 7400, image: './assets/images/cat-deserts.jpg', description: 'Dramatic red sandstone valleys and tranquil desert stargazing camps.' },
      ],
    },
  },
  {
    id: 'adventure',
    title: 'Adventure',
    subtitle: 'Treks & Outdoor Thrills',
    description: 'High-altitude ridge treks, white-water rafting and active outdoor expeditions.',
    image: './assets/images/cat-adventure.jpg',
    indiaImage: './assets/images/cat-adventure.jpg',
    internationalImage: './assets/images/dest-interlaken.jpg',
    destinations: {
      india: [
        { slug: 'manali', name: 'Manali & Solang', location: 'Himachal Pradesh, India', bestTime: 'Oct – Jun', budget: 1700, image: './assets/images/cat-adventure.jpg', description: 'Himalayan ridge treks, Solang Valley ropeways and mountain trails.' },
        { slug: 'rishikesh', name: 'Rishikesh', location: 'Uttarakhand, India', bestTime: 'Sep – Apr', budget: 1150, image: './assets/images/cat-spiritual.jpg', description: 'Shivpuri Ganga river rafting, cliff trails and Himalayan foothill hikes.' },
        { slug: 'andaman', name: 'Andaman Reefs', location: 'Andaman & Nicobar, India', bestTime: 'Nov – Apr', budget: 3200, image: './assets/images/cat-beaches.jpg', description: 'Coral reef snorkelling, sea kayaking and coastal island exploration.' },
      ],
      international: [
        { slug: 'interlaken', name: 'Interlaken', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: './assets/images/dest-interlaken.jpg', description: 'Grindelwald First cliff walks, alpine trails and glacial valley passes.' },
        { slug: 'dubai', name: 'Dubai Dunes', location: 'Dubai, UAE', bestTime: 'Nov – Mar', budget: 5600, image: './assets/images/dest-dubai.jpg', description: 'Desert dune bashing, sky-high observation decks and marina cruises.' },
      ],
    },
  },
  {
    id: 'spiritual',
    title: 'Spiritual Places',
    subtitle: 'Sacred Ghats & Calm',
    description: 'Evening river aartis, ancient temples, yoga retreats and mindful journeys.',
    image: './assets/images/cat-spiritual.jpg',
    indiaImage: './assets/images/cat-spiritual.jpg',
    internationalImage: './assets/images/cat-international.jpg',
    destinations: {
      india: [
        { slug: 'rishikesh', name: 'Rishikesh', location: 'Uttarakhand, India', bestTime: 'Sep – Apr', budget: 1150, image: './assets/images/cat-spiritual.jpg', description: 'Sacred Ganga ghats, yoga retreats and peaceful Himalayan foothills.' },
        { slug: 'varanasi', name: 'Varanasi', location: 'Uttar Pradesh, India', bestTime: 'Oct – Mar', budget: 1100, image: './assets/images/cat-historical.jpg', description: 'Timeless riverfront ghats, sunrise boat rides and Dashashwamedh Aarti.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali Temples', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: './assets/images/cat-international.jpg', description: 'Cliffside Uluwatu and Tanah Lot shrines with tranquil wellness retreats.' },
        { slug: 'kyoto', name: 'Kyoto', location: 'Japan', bestTime: 'Mar – May', budget: 10500, image: './assets/images/cat-forests.jpg', description: 'Serene bamboo groves, wooden shrines and contemplative zen gardens.' },
      ],
    },
  },
  {
    id: 'wildlife',
    title: 'Wildlife',
    subtitle: 'Safaris & Sanctuaries',
    description: 'Guided jungle safaris, rich biodiversity and peaceful conservation reserves.',
    image: './assets/images/cat-forests.jpg',
    indiaImage: './assets/images/cat-forests.jpg',
    internationalImage: './assets/images/cat-deserts.jpg',
    destinations: {
      india: [
        { slug: 'jim-corbett', name: 'Jim Corbett', location: 'Uttarakhand, India', bestTime: 'Nov – Jun', budget: 1850, image: './assets/images/cat-forests.jpg', description: 'Morning sal-forest jeep safaris and Kosi riverbank birdwatching.' },
        { slug: 'munnar', name: 'Eravikulam Reserve', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: './assets/images/cat-mountains.jpg', description: 'High-altitude shola grasslands and Nilgiri tahr sanctuary trails.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali Nature Parks', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: './assets/images/cat-international.jpg', description: 'Tropical bird sanctuaries, forest reserves and marine coral parks.' },
      ],
    },
  },
  {
    id: 'lakes',
    title: 'Lakes & Waterfalls',
    subtitle: 'Tranquil Watersides',
    description: 'Mirror-still alpine lakes, monsoon cascades and scenic boating loops.',
    image: './assets/images/dest-interlaken.jpg',
    indiaImage: './assets/images/cat-forests.jpg',
    internationalImage: './assets/images/dest-interlaken.jpg',
    destinations: {
      india: [
        { slug: 'munnar', name: 'Munnar Waterfalls', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: './assets/images/cat-forests.jpg', description: 'Attukad & Lakkam forest falls with calm reservoir viewpoints.' },
        { slug: 'manali', name: 'Jogini Waterfall', location: 'Himachal Pradesh, India', bestTime: 'Apr – Oct', budget: 1700, image: './assets/images/cat-mountains.jpg', description: 'Scenic pine-forest waterfall hike overlooking the Kullu Valley.' },
      ],
      international: [
        { slug: 'interlaken', name: 'Lake Brienz & Thun', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: './assets/images/dest-interlaken.jpg', description: 'Turquoise glacial lakes framed by steep forested Swiss mountains.' },
      ],
    },
  },
  {
    id: 'international',
    title: 'International Escapes',
    subtitle: 'Global Horizons',
    description: 'Curated international cities, tropical islands and iconic alpine landscapes.',
    image: './assets/images/cat-international.jpg',
    indiaImage: './assets/images/cat-beaches.jpg',
    internationalImage: './assets/images/dest-dubai.jpg',
    destinations: {
      india: [
        { slug: 'andaman', name: 'Andaman Islands', location: 'India', bestTime: 'Nov – Apr', budget: 3200, image: './assets/images/cat-beaches.jpg', description: 'Tropical island feel within India with coral reefs and serene beaches.' },
        { slug: 'goa', name: 'Goa', location: 'India', bestTime: 'Nov – Feb', budget: 1900, image: './assets/images/cat-international.jpg', description: 'Coastal heritage, palm-fringed coves and relaxed international-style cafes.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali', location: 'Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: './assets/images/cat-international.jpg', description: 'Emerald rice terraces, cliffside temples, island coves and wellness retreats.' },
        { slug: 'dubai', name: 'Dubai', location: 'United Arab Emirates', bestTime: 'Nov – Mar', budget: 5600, image: './assets/images/dest-dubai.jpg', description: 'Futuristic skyline, desert safaris, waterfront souks and world-class dining.' },
        { slug: 'interlaken', name: 'Interlaken & Alps', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: './assets/images/dest-interlaken.jpg', description: 'Turquoise alpine lakes, glacier railways and storybook mountain villages.' },
      ],
    },
  },
];
