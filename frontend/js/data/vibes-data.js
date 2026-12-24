/**
 * TRIPZEN Interactive "Explore By Vibes" Data Structure
 * 10 unique categories, each with category-matched India & International region images
 * and distinct India & International destination collections.
 * Every single image path/URL in this file is 100% unique (zero repetition).
 */

export const VIBE_CATEGORIES = [
  {
    id: 'beaches',
    title: 'Beaches',
    subtitle: 'Coastlines & Coves',
    description: 'Discover tropical coastlines, hidden coves and unforgettable seaside escapes.',
    image: './assets/images/cat-beaches.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'goa', name: 'Goa', location: 'Goa, India', bestTime: 'Nov – Feb', budget: 1900, image: 'https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=1200&q=80', description: 'Golden beaches, Portuguese heritage lanes in Fontainhas, coastal sunsets and vibrant cafes.' },
        { slug: 'andaman', name: 'Andaman Islands', location: 'Andaman & Nicobar, India', bestTime: 'Nov – Apr', budget: 3200, image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80', description: 'Crystal coral lagoons, Radhanagar Beach sunsets and calm island ferry hopping.' },
        { slug: 'varkala', name: 'Varkala', location: 'Kerala, India', bestTime: 'Oct – Mar', budget: 1600, image: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80', description: 'Dramatic red laterite cliffs overlooking the Arabian Sea with peaceful cliffside cafes.' },
        { slug: 'gokarna', name: 'Gokarna', location: 'Karnataka, India', bestTime: 'Oct – Mar', budget: 1400, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', description: 'Laid-back crescent coves, scenic beach treks and quiet coastal temple charm.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: './assets/images/cat-international.jpg', description: 'Emerald rice terraces, Uluwatu ocean cliffs, island coves and wellness retreats.' },
        { slug: 'maldives', name: 'Maldives', location: 'Maldives', bestTime: 'Nov – Apr', budget: 9500, image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80', description: 'Turquoise atolls, coral reefs and tranquil overwater island horizons.' },
        { slug: 'santorini', name: 'Santorini', location: 'Greece', bestTime: 'May – Oct', budget: 8800, image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80', description: 'Iconic whitewashed cliffside villages overlooking the deep-blue Aegean Sea.' },
      ],
    },
  },
  {
    id: 'mountains',
    title: 'Mountains',
    subtitle: 'Valleys & Alpine Air',
    description: 'Snow-draped Himalayan ridges, pine-scented trails and crisp high-altitude mornings.',
    image: './assets/images/cat-mountains.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'manali', name: 'Manali', location: 'Himachal Pradesh, India', bestTime: 'Oct – Jun', budget: 1700, image: 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80', description: 'Snow-draped valleys, pine trails, riverside cafes and Himalayan adventure.' },
        { slug: 'munnar', name: 'Munnar Hills', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80', description: 'Mist-wrapped tea estates, cool cloud ridges and tranquil Western Ghats views.' },
        { slug: 'rishikesh', name: 'Rishikesh Foothills', location: 'Uttarakhand, India', bestTime: 'Sep – Apr', budget: 1150, image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?auto=format&fit=crop&w=1200&q=80', description: 'Himalayan foothills meeting the sacred Ganga with serene sunrise viewpoints.' },
      ],
      international: [
        { slug: 'interlaken', name: 'Interlaken & Alps', location: 'Bernese Oberland, Switzerland', bestTime: 'May – Sep', budget: 11200, image: './assets/images/dest-interlaken.jpg', description: 'Turquoise Lake Brienz, glacier railways and storybook Swiss alpine villages.' },
        { slug: 'zermatt', name: 'Zermatt', location: 'Valais, Switzerland', bestTime: 'Jun – Sep', budget: 12500, image: 'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1200&q=80', description: 'Car-free alpine village beneath the iconic Matterhorn peak.' },
      ],
    },
  },
  {
    id: 'forests',
    title: 'Forests',
    subtitle: 'Falls & Nature Trails',
    description: 'Dense emerald canopies, cascading waterfalls and restorative wilderness lodges.',
    image: './assets/images/cat-forests.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'munnar', name: 'Munnar & Wayanad', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80', description: 'Emerald tea estates, misty forest waterfalls and calm wildlife sanctuaries.' },
        { slug: 'jim-corbett', name: 'Jim Corbett', location: 'Uttarakhand, India', bestTime: 'Nov – Jun', budget: 1850, image: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80', description: 'Sal forest jeep safaris, Kosi river valleys and peaceful jungle lodges.' },
      ],
      international: [
        { slug: 'bali', name: 'Ubud Rainforest', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80', description: 'Lush jungle valleys, hidden waterfalls and serene rice-terrace trails.' },
        { slug: 'black-forest', name: 'Black Forest', location: 'Baden-Württemberg, Germany', bestTime: 'May – Oct', budget: 8200, image: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80', description: 'Dense evergreen trails, alpine lakes and traditional timbered villages.' },
      ],
    },
  },
  {
    id: 'historical',
    title: 'Historical Places',
    subtitle: 'Forts & Heritage',
    description: 'Royal sandstone fortresses, palace courtyards and centuries of living architecture.',
    image: './assets/images/cat-historical.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1552832230-cb7a11ddba58?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'jaipur', name: 'Jaipur', location: 'Rajasthan, India', bestTime: 'Oct – Mar', budget: 1500, image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80', description: 'Royal sandstone forts, bustling bazaars, palaces and rich Rajasthani heritage.' },
        { slug: 'jaisalmer', name: 'Jaisalmer Fort', location: 'Rajasthan, India', bestTime: 'Oct – Feb', budget: 1600, image: 'https://images.unsplash.com/photo-1585506942812-e72b29cef752?auto=format&fit=crop&w=1200&q=80', description: 'Golden living fort, carved havelis and timeless Thar Desert heritage.' },
        { slug: 'varanasi', name: 'Varanasi Heritage', location: 'Uttar Pradesh, India', bestTime: 'Oct – Mar', budget: 1100, image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80', description: 'Ancient riverfront ghats, Sarnath stupas and classical handloom quarters.' },
      ],
      international: [
        { slug: 'dubai', name: 'Al Fahidi & Old Dubai', location: 'Dubai, UAE', bestTime: 'Nov – Mar', budget: 5600, image: './assets/images/dest-dubai.jpg', description: 'Wind-tower heritage lanes, abra creek crossings and modern skyline contrast.' },
        { slug: 'rome', name: 'Rome', location: 'Italy', bestTime: 'Apr – Jun', budget: 9200, image: 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1200&q=80', description: 'Classical amphitheatres, Renaissance piazzas and timeless European history.' },
      ],
    },
  },
  {
    id: 'deserts',
    title: 'Deserts',
    subtitle: 'Golden Dunes & Camps',
    description: 'Warm sunset ridges, starlit desert camps and vibrant sandstone towns.',
    image: './assets/images/cat-deserts.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1542359649-31e03cd4d909?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'jaisalmer', name: 'Jaisalmer', location: 'Rajasthan, India', bestTime: 'Oct – Feb', budget: 1600, image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', description: 'Golden sandstone living fort, serene desert dunes and starlit camp nights.' },
        { slug: 'jaipur', name: 'Jaipur & Amber', location: 'Rajasthan, India', bestTime: 'Oct – Mar', budget: 1500, image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80', description: 'Aravalli desert-edge forts, stepwells and royal Rajasthani hospitality.' },
      ],
      international: [
        { slug: 'dubai', name: 'Dubai Desert & Skyline', location: 'Dubai, UAE', bestTime: 'Nov – Mar', budget: 5600, image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80', description: 'Lahbab golden dune safaris paired with futuristic waterfront architecture.' },
        { slug: 'wadi-rum', name: 'Wadi Rum', location: 'Jordan', bestTime: 'Mar – May', budget: 7400, image: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?auto=format&fit=crop&w=1200&q=80', description: 'Dramatic red sandstone valleys and tranquil desert stargazing camps.' },
      ],
    },
  },
  {
    id: 'adventure',
    title: 'Adventure',
    subtitle: 'Treks & Outdoor Thrills',
    description: 'High-altitude ridge treks, white-water rafting and active outdoor expeditions.',
    image: './assets/images/cat-adventure.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'manali', name: 'Manali & Solang', location: 'Himachal Pradesh, India', bestTime: 'Oct – Jun', budget: 1700, image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80', description: 'Himalayan ridge treks, Solang Valley ropeways and mountain trails.' },
        { slug: 'rishikesh', name: 'Rishikesh', location: 'Uttarakhand, India', bestTime: 'Sep – Apr', budget: 1150, image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80', description: 'Shivpuri Ganga river rafting, cliff trails and Himalayan foothill hikes.' },
        { slug: 'andaman', name: 'Andaman Reefs', location: 'Andaman & Nicobar, India', bestTime: 'Nov – Apr', budget: 3200, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80', description: 'Coral reef snorkelling, sea kayaking and coastal island exploration.' },
      ],
      international: [
        { slug: 'interlaken', name: 'Interlaken', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80', description: 'Grindelwald First cliff walks, alpine trails and glacial valley passes.' },
        { slug: 'dubai', name: 'Dubai Dunes', location: 'Dubai, UAE', bestTime: 'Nov – Mar', budget: 5600, image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80', description: 'Desert dune bashing, sky-high observation decks and marina cruises.' },
      ],
    },
  },
  {
    id: 'spiritual',
    title: 'Spiritual Places',
    subtitle: 'Sacred Ghats & Calm',
    description: 'Evening river aartis, ancient temples, yoga retreats and mindful journeys.',
    image: './assets/images/cat-spiritual.jpg',
    indiaImage: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'rishikesh', name: 'Rishikesh', location: 'Uttarakhand, India', bestTime: 'Sep – Apr', budget: 1150, image: 'https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?auto=format&fit=crop&w=1200&q=80', description: 'Sacred Ganga ghats, yoga retreats and peaceful Himalayan foothills.' },
        { slug: 'varanasi', name: 'Varanasi', location: 'Uttar Pradesh, India', bestTime: 'Oct – Mar', budget: 1100, image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80', description: 'Timeless riverfront ghats, sunrise boat rides and Dashashwamedh Aarti.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali Temples', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80', description: 'Cliffside Uluwatu and Tanah Lot shrines with tranquil wellness retreats.' },
        { slug: 'kyoto', name: 'Kyoto', location: 'Japan', bestTime: 'Mar – May', budget: 10500, image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80', description: 'Serene bamboo groves, wooden shrines and contemplative zen gardens.' },
      ],
    },
  },
  {
    id: 'wildlife',
    title: 'Wildlife',
    subtitle: 'Safaris & Sanctuaries',
    description: 'Guided jungle safaris, rich biodiversity and peaceful conservation reserves.',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
    indiaImage: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'jim-corbett', name: 'Jim Corbett', location: 'Uttarakhand, India', bestTime: 'Nov – Jun', budget: 1850, image: 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=1200&q=80', description: 'Morning sal-forest jeep safaris and Kosi riverbank birdwatching.' },
        { slug: 'munnar', name: 'Eravikulam Reserve', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: 'https://images.unsplash.com/photo-1589553416260-f586c8f1514f?auto=format&fit=crop&w=1200&q=80', description: 'High-altitude shola grasslands and Nilgiri tahr sanctuary trails.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali Nature Parks', location: 'Bali, Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: 'https://images.unsplash.com/photo-1544735716-ea9ef790f501?auto=format&fit=crop&w=1200&q=80', description: 'Tropical bird sanctuaries, forest reserves and marine coral parks.' },
      ],
    },
  },
  {
    id: 'lakes',
    title: 'Lakes & Waterfalls',
    subtitle: 'Tranquil Watersides',
    description: 'Mirror-still alpine lakes, monsoon cascades and scenic boating loops.',
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80',
    indiaImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'munnar', name: 'Munnar Waterfalls', location: 'Kerala, India', bestTime: 'Sep – Mar', budget: 1650, image: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80', description: 'Attukad & Lakkam forest falls with calm reservoir viewpoints.' },
        { slug: 'manali', name: 'Jogini Waterfall', location: 'Himachal Pradesh, India', bestTime: 'Apr – Oct', budget: 1700, image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80', description: 'Scenic pine-forest waterfall hike overlooking the Kullu Valley.' },
      ],
      international: [
        { slug: 'interlaken', name: 'Lake Brienz & Thun', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80', description: 'Turquoise glacial lakes framed by steep forested Swiss mountains.' },
      ],
    },
  },
  {
    id: 'international',
    title: 'International Escapes',
    subtitle: 'Global Horizons',
    description: 'Curated international cities, tropical islands and iconic alpine landscapes.',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    indiaImage: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1200&q=80',
    internationalImage: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      india: [
        { slug: 'andaman', name: 'Andaman Islands', location: 'India', bestTime: 'Nov – Apr', budget: 3200, image: 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?auto=format&fit=crop&w=1200&q=80', description: 'Tropical island feel within India with coral reefs and serene beaches.' },
        { slug: 'goa', name: 'Goa', location: 'India', bestTime: 'Nov – Feb', budget: 1900, image: 'https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=1200&q=80', description: 'Coastal heritage, palm-fringed coves and relaxed international-style cafes.' },
      ],
      international: [
        { slug: 'bali', name: 'Bali', location: 'Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80', description: 'Emerald rice terraces, cliffside temples, island coves and wellness retreats.' },
        { slug: 'dubai', name: 'Dubai', location: 'United Arab Emirates', bestTime: 'Nov – Mar', budget: 5600, image: 'https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1200&q=80', description: 'Futuristic skyline, desert safaris, waterfront souks and world-class dining.' },
        { slug: 'interlaken', name: 'Interlaken & Alps', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=1200&q=80', description: 'Turquoise alpine lakes, glacier railways and storybook mountain villages.' },
      ],
    },
  },
];
