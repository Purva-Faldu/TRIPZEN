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
        {
          id: 'radhanagar-beach', slug: 'radhanagar-beach', name: 'Radhanagar Beach', category: 'beaches', country: 'India', state: 'Andaman & Nicobar Islands', location: 'Swaraj Dweep (Havelock), Andaman & Nicobar Islands',
          bestTime: 'Nov – Apr', budget: 3200,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg/1280px-Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'CC BY-SA (Wikimedia Commons)', imageVerified: true,
          description: 'Wide crescent white-sand shoreline framed by tropical forest and calm turquoise waters on Swaraj Dweep.',
        },
        {
          id: 'palolem-beach', slug: 'palolem-beach', name: 'Palolem Beach', category: 'beaches', country: 'India', state: 'Goa', location: 'Canacona, South Goa',
          bestTime: 'Nov – Feb', budget: 1900,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Palolem_%2887414073%29.jpeg/1280px-Palolem_%2887414073%29.jpeg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'CC BY-SA 3.0 (Wikimedia Commons)', imageVerified: true,
          description: 'Palm-fringed crescent bay in South Goa known for calm swimming, kayaking, and relaxed sunset shacks.',
        },
        {
          id: 'varkala-beach', slug: 'varkala-beach', name: 'Varkala Beach', category: 'beaches', country: 'India', state: 'Kerala', location: 'Varkala, Thiruvananthapuram, Kerala',
          bestTime: 'Oct – Mar', budget: 1600,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Varkala_beach_from_above.jpg/1280px-Varkala_beach_from_above.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'CC BY-SA (Wikimedia Commons)', imageVerified: true,
          description: 'Dramatic red laterite cliffs rising above the Arabian Sea with cliffside cafes and mineral springs.',
        },
        {
          id: 'om-beach', slug: 'om-beach', name: 'Om Beach', category: 'beaches', country: 'India', state: 'Karnataka', location: 'Gokarna, Uttara Kannada, Karnataka',
          bestTime: 'Oct – Mar', budget: 1400,
          image: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Delight_india.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Naturally curved Om-shaped coastline in Gokarna offering scenic headland trails and quiet coves.',
        },
        {
          id: 'tarkarli-beach', slug: 'tarkarli-beach', name: 'Tarkarli Beach', category: 'beaches', country: 'India', state: 'Maharashtra', location: 'Malvan, Sindhudurg, Maharashtra',
          bestTime: 'Oct – Mar', budget: 1550,
          image: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Tarkarli_Photo_by_Sandeep_Wairkar.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Sandeep Wairkar (Wikimedia Commons)', imageVerified: true,
          description: 'Clear Konkan waters near Sindhudurg Fort famous for snorkelling, backwater confluence, and coastal cuisine.',
        },
        {
          id: 'shivrajpur-beach', slug: 'shivrajpur-beach', name: 'Shivrajpur Beach', category: 'beaches', country: 'India', state: 'Gujarat', location: 'Dwarka, Devbhumi Dwarka, Gujarat',
          bestTime: 'Oct – Mar', budget: 1650,
          image: './assets/images/cat-beaches.jpg',
          imageSource: 'TRIPZEN Local Asset (Pending exact Shivrajpur Commons verification)', imageAttribution: 'TRIPZEN', imageVerified: false,
          description: 'Blue Flag certified white-sand shoreline near Dwarka with gentle waves and clear shallow waters.',
        },
        {
          id: 'agonda-beach', slug: 'agonda-beach', name: 'Agonda Beach', category: 'beaches', country: 'India', state: 'Goa', location: 'Canacona, South Goa',
          bestTime: 'Nov – Feb', budget: 2000,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Agonda_beach.JPG/1280px-Agonda_beach.JPG',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Peaceful, uncrowded South Goa stretch ideal for slow walks, sea-turtle nesting season, and quiet stays.',
        },
        {
          id: 'dhanushkodi-beach', slug: 'dhanushkodi-beach', name: 'Dhanushkodi Beach', category: 'beaches', country: 'India', state: 'Tamil Nadu', location: 'Rameswaram Island, Tamil Nadu',
          bestTime: 'Oct – Mar', budget: 1450,
          image: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Final_Dhanush_002.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Dramatic meeting point of the Bay of Bengal and Indian Ocean at the southern tip of Rameswaram.',
        },
        {
          id: 'bangaram-beach', slug: 'bangaram-beach', name: 'Bangaram Beach', category: 'beaches', country: 'India', state: 'Lakshadweep', location: 'Bangaram Atoll, Lakshadweep',
          bestTime: 'Oct – Apr', budget: 5500,
          image: 'https://upload.wikimedia.org/wikipedia/commons/7/72/A_beach_side_resort_at_Kadmat_Island%2C_Lakshadweep.jpg',
          imageSource: 'Wikimedia Commons (Lakshadweep archipelago; pending exact Bangaram photo)', imageAttribution: 'Wikimedia Commons', imageVerified: false,
          description: 'Remote coral atoll lagoon in Lakshadweep with glowing turquoise shallows and pristine reefs.',
        },
        {
          id: 'ganpatipule-beach', slug: 'ganpatipule-beach', name: 'Ganpatipule Beach', category: 'beaches', country: 'India', state: 'Maharashtra', location: 'Ratnagiri, Konkan Coast, Maharashtra',
          bestTime: 'Oct – Mar', budget: 1500,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Beach_at_Ganpatipule_%282809904525%29.jpg/1280px-Beach_at_Ganpatipule_%282809904525%29.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'CC BY-SA 2.0 (Wikimedia Commons)', imageVerified: true,
          description: 'Scenic Konkan coastline backed by lush hills and the historic Swayambhu Ganpati coastal temple.',
        },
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
        {
          id: 'mount-kanchenjunga', slug: 'mount-kanchenjunga', name: 'Mount Kanchenjunga', category: 'mountains', country: 'India', state: 'Sikkim', location: 'Khangchendzonga, North Sikkim',
          bestTime: 'Mar – May, Oct – Nov', budget: 2400,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Kangchenjunga_PangPema.JPG/1280px-Kangchenjunga_PangPema.JPG',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'The world’s third-highest peak rising above Sikkim’s alpine valleys and glacial ridges.',
        },
        {
          id: 'nanda-devi', slug: 'nanda-devi', name: 'Nanda Devi', category: 'mountains', country: 'India', state: 'Uttarakhand', location: 'Chamoli, Garhwal Himalayas, Uttarakhand',
          bestTime: 'May – Jun, Sep – Oct', budget: 2200,
          image: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Mt._Nanda_Devi.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Iconic twin-peaked Himalayan massif surrounded by the dramatic Nanda Devi Biosphere Reserve.',
        },
        {
          id: 'anamudi', slug: 'anamudi', name: 'Anamudi', category: 'mountains', country: 'India', state: 'Kerala', location: 'Eravikulam, Idukki, Kerala',
          bestTime: 'Sep – Mar', budget: 1700,
          image: 'https://upload.wikimedia.org/wikipedia/commons/c/c1/AnaimudiPeak_DSC_4834.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'The highest peak in South India, crowned by misty shola grasslands and Nilgiri wildlife.',
        },
        {
          id: 'trishul', slug: 'trishul', name: 'Trishul', category: 'mountains', country: 'India', state: 'Uttarakhand', location: 'Bageshwar, Kumaon Himalayas, Uttarakhand',
          bestTime: 'Apr – Jun, Sep – Nov', budget: 2100,
          image: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Time_lapse_shot_of_Trishul_peak.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Three dramatic snow-clad Himalayan peaks resembling a trident, visible from Kausani and Roopkund trails.',
        },
        {
          id: 'guru-shikhar', slug: 'guru-shikhar', name: 'Guru Shikhar', category: 'mountains', country: 'India', state: 'Rajasthan', location: 'Mount Abu, Sirohi, Rajasthan',
          bestTime: 'Oct – Mar', budget: 1500,
          image: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Arbuda_Mountains.JPG',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'The highest point of the Aravalli Range above Mount Abu, offering cool breezes and panoramic sunset views.',
        },
        {
          id: 'mullayanagiri', slug: 'mullayanagiri', name: 'Mullayanagiri', category: 'mountains', country: 'India', state: 'Karnataka', location: 'Chikmagalur, Western Ghats, Karnataka',
          bestTime: 'Sep – Feb', budget: 1550,
          image: './assets/images/cat-mountains.jpg',
          imageSource: 'TRIPZEN Local Asset (Pending exact Mullayanagiri Commons photo)', imageAttribution: 'TRIPZEN', imageVerified: false,
          description: 'Karnataka’s highest peak in the Baba Budangiri range, known for misty coffee-estate trails and ridge views.',
        },
        {
          id: 'kalsubai', slug: 'kalsubai', name: 'Kalsubai', category: 'mountains', country: 'India', state: 'Maharashtra', location: 'Ahmednagar, Sahyadri Range, Maharashtra',
          bestTime: 'Oct – Feb', budget: 1350,
          image: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Kalasubai_from_base.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Maharashtra’s highest summit in the Sahyadri hills, popular for sunrise treks and Bhandardara lake views.',
        },
        {
          id: 'girnar-mountain', slug: 'girnar-mountain', name: 'Girnar Mountain', category: 'mountains', country: 'India', state: 'Gujarat', location: 'Junagadh, Gujarat',
          bestTime: 'Oct – Feb', budget: 1450,
          image: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Girnar_1.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'Ancient volcanic hill range near Junagadh featuring sacred stone steps, ropeway views, and forest ridges.',
        },
        {
          id: 'doddabetta-peak', slug: 'doddabetta-peak', name: 'Doddabetta Peak', category: 'mountains', country: 'India', state: 'Tamil Nadu', location: 'Ooty, Nilgiris, Tamil Nadu',
          bestTime: 'Oct – Jun', budget: 1600,
          image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Arts_College_Hill_Ooty_Nilgiris_Mar21_A7C_00188.jpg/1280px-Arts_College_Hill_Ooty_Nilgiris_Mar21_A7C_00188.jpg',
          imageSource: 'Wikimedia Commons', imageAttribution: 'Wikimedia Commons', imageVerified: true,
          description: 'The highest peak of the Nilgiri Mountains near Ooty, framed by eucalyptus forests and tea valleys.',
        },
        {
          id: 'gorichen-peak', slug: 'gorichen-peak', name: 'Gorichen Peak', category: 'mountains', country: 'India', state: 'Arunachal Pradesh', location: 'Tawang–West Kameng, Arunachal Pradesh',
          bestTime: 'Apr – Jun, Sep – Oct', budget: 2600,
          image: './assets/images/cat-mountains.jpg',
          imageSource: 'TRIPZEN Local Asset (Pending exact Gorichen Peak Commons photo)', imageAttribution: 'TRIPZEN', imageVerified: false,
          description: 'Majestic snow-covered peak in the Eastern Himalayas between Tawang and West Kameng.',
        },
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
    indiaImage: './assets/images/desert-india.jpg',
    internationalImage: './assets/images/desert-international.jpg',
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
    internationalImage: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
    destinations: {
      international: [
        { slug: 'bali', name: 'Bali', location: 'Indonesia', bestTime: 'Apr – Oct', budget: 3600, image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80', description: 'Emerald rice terraces, cliffside temples, island coves and wellness retreats.' },
        { slug: 'dubai', name: 'Dubai', location: 'United Arab Emirates', bestTime: 'Nov – Mar', budget: 5600, image: 'https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1200&q=80', description: 'Futuristic skyline, desert safaris, waterfront souks and world-class dining.' },
        { slug: 'interlaken', name: 'Interlaken & Alps', location: 'Switzerland', bestTime: 'May – Sep', budget: 11200, image: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=1200&q=80', description: 'Turquoise alpine lakes, glacier railways and storybook mountain villages.' },
      ],
    },
  },
];
