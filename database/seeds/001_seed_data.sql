-- ============================================================================
-- TRIPZEN Seed Data 001 (Sample & Estimated Catalog Data)
-- Clearly marked as sample/estimated; replace with live APIs in production.
-- ============================================================================

INSERT INTO destination_categories (slug, name, description, icon_name, display_order) VALUES
  ('beaches', 'Beaches', 'Sunlit coastlines, turquoise coves and relaxed seaside escapes.', 'umbrella', 1),
  ('mountains', 'Mountains and Hills', 'Misty peaks, pine valleys, scenic drives and crisp alpine air.', 'mountain', 2),
  ('forests', 'Forests and Jungles', 'Dense canopies, emerald trails and peaceful nature retreats.', 'trees', 3),
  ('historical', 'Historical Places', 'Forts, palaces, ancient ruins and timeless architectural stories.', 'landmark', 4),
  ('deserts', 'Deserts', 'Golden dunes, star-filled skies and vibrant heritage towns.', 'sun', 5),
  ('adventure', 'Adventure', 'Trekking, rafting, paragliding and adrenaline-packed journeys.', 'compass', 6),
  ('spiritual', 'Religious and Spiritual', 'Sacred ghats, serene temples, monasteries and mindful travel.', 'sparkles', 7),
  ('wildlife', 'Wildlife and National Parks', 'Guided safaris, rich biodiversity and conservation sanctuaries.', 'binoculars', 8),
  ('lakes', 'Lakes and Waterfalls', 'Tranquil watersides, boating loops and cascading monsoon falls.', 'waves', 9),
  ('romantic', 'Romantic Destinations', 'Scenic hideaways, sunset cruises and intimate boutique stays.', 'heart', 10),
  ('city', 'City Exploration', 'Walkable neighborhoods, modern skylines, cafes and local life.', 'building-2', 11),
  ('cultural', 'Cultural Experiences', 'Festivals, regional crafts, classical arts and culinary heritage.', 'palette', 12),
  ('snow', 'Snow Destinations', 'Winter wonderlands, snowy passes and cozy mountain chalets.', 'snowflake', 13),
  ('islands', 'Island Destinations', 'Coral lagoons, island hopping and calm oceanic horizons.', 'palmtree', 14)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (
  slug, name, state_or_region, country, scope, short_description, description,
  image_url, best_season, ideal_min_days, ideal_max_days,
  daily_budget_min, daily_budget_mid, daily_budget_luxury,
  latitude, longitude, rating, is_featured, is_hidden_gem, highlights, hidden_places, categories
) VALUES
  (
    'manali', 'Manali', 'Himachal Pradesh', 'India', 'domestic',
    'Snow-draped valleys, pine trails, riverside cafes and Himalayan adventure.',
    'Nestled in the Kullu Valley along the Beas River, Manali pairs easy-paced village walks with thrilling mountain passes and cozy homestays.',
    '/assets/images/cat-mountains.jpg', 'Oct - Jun', 3, 6, 1800, 3600, 8500,
    32.2432, 77.1892, 4.7, TRUE, FALSE,
    '["Hadimba Devi Temple","Old Manali Promenade","Solang Valley","Jogini Waterfall","Naggar Castle"]'::jsonb,
    '["Sethon Village","Jana Waterfall Trail","Sajla Temple"]'::jsonb,
    '["mountains","adventure","snow","romantic","lakes"]'::jsonb
  ),
  (
    'goa', 'Goa', 'Goa', 'India', 'domestic',
    'Golden beaches, Portuguese heritage lanes, coastal sunsets and vibrant cafes.',
    'From quiet South Goa coves to historic Fontainhas streets, Goa adapts effortlessly to backpackers, families and luxury travellers alike.',
    '/assets/images/cat-beaches.jpg', 'Nov - Feb', 3, 6, 2000, 4200, 10500,
    15.4909, 73.8278, 4.6, TRUE, FALSE,
    '["Baga & Calangute Stretch","Fontainhas Latin Quarter","Chapora Fort Sunset","Palolem Beach","Dudhsagar Falls Viewpoint"]'::jsonb,
    '["Kakolem Beach","Divar Island Ferry","Chorla Ghat Drive"]'::jsonb,
    '["beaches","romantic","city","cultural","adventure"]'::jsonb
  ),
  (
    'jaipur', 'Jaipur', 'Rajasthan', 'India', 'domestic',
    'Royal sandstone forts, bustling bazaars, palaces and rich Rajasthani heritage.',
    'India''s Pink City blends monumental hilltop forts with curated craft markets, stepwells and unforgettable vegetarian royal thalis.',
    '/assets/images/cat-historical.jpg', 'Oct - Mar', 2, 5, 1600, 3400, 9200,
    26.9124, 75.7873, 4.7, TRUE, FALSE,
    '["Amber Fort","Hawa Mahal","City Palace","Jantar Mantar","Nahargarh Fort Sunset"]'::jsonb,
    '["Panna Meena ka Kund","Galtaji Monkey Temple","Kishanpole Craft Lanes"]'::jsonb,
    '["historical","cultural","city","deserts","romantic"]'::jsonb
  ),
  (
    'rishikesh', 'Rishikesh', 'Uttarakhand', 'India', 'domestic',
    'Sacred Ganga ghats, yoga retreats, river rafting and Himalayan foothills.',
    'Known as the Yoga Capital of the World, Rishikesh offers budget-friendly spiritual serenity right alongside thrilling white-water rapids.',
    '/assets/images/cat-mountains.jpg', 'Sep - Apr', 2, 4, 1200, 2600, 6800,
    30.0869, 78.2676, 4.6, TRUE, FALSE,
    '["Triveni Ghat Ganga Aarti","Ram Jhula Walk","Beatles Ashram","Shivpuri River Rafting","Neer Garh Waterfall"]'::jsonb,
    '["Kunjapuri Sunrise Ridge","Vashishta Gufa","Patna Waterfall"]'::jsonb,
    '["spiritual","adventure","mountains","lakes","forests"]'::jsonb
  ),
  (
    'jaisalmer', 'Jaisalmer', 'Rajasthan', 'India', 'domestic',
    'Golden sandstone living fort, serene desert dunes and starlit camp nights.',
    'Rising out of the Thar Desert, Jaisalmer captivates with carved havelis, golden sunset dunes and quiet cultural evenings.',
    '/assets/images/cat-historical.jpg', 'Oct - Feb', 2, 4, 1700, 3500, 8200,
    26.9157, 70.9083, 4.6, FALSE, FALSE,
    '["Jaisalmer Fort","Patwon Ki Haveli","Gadisar Lake","Sam Sand Dunes","Kuldhara Heritage Village"]'::jsonb,
    '["Khuri Quiet Dunes","Bada Bagh Cenotaphs","Amar Sagar Jain Temple"]'::jsonb,
    '["deserts","historical","cultural","adventure","romantic"]'::jsonb
  ),
  (
    'bali', 'Bali', 'Bali', 'Indonesia', 'international',
    'Emerald rice terraces, cliffside temples, island coves and wellness retreats.',
    'Bali balances Ubud''s lush jungle calm with Uluwatu''s ocean cliffs, offering exceptional value for international travellers.',
    '/assets/images/cat-beaches.jpg', 'Apr - Oct', 4, 8, 3800, 6800, 15500,
    -8.4095, 115.1889, 4.8, TRUE, FALSE,
    '["Tegallalang Rice Terraces","Uluwatu Cliff Temple","Ubud Art Market","Tanah Lot Sunset","Nusa Penida Day Trip"]'::jsonb,
    '["Sidemen Valley","Tibumana Waterfall","Amed Coastal Village"]'::jsonb,
    '["islands","beaches","forests","spiritual","romantic","cultural"]'::jsonb
  ),
  (
    'dubai', 'Dubai', 'Dubai', 'United Arab Emirates', 'international',
    'Futuristic skyline, desert safaris, waterfront souks and world-class dining.',
    'A dynamic blend of gleaming architecture, traditional abra boat rides and golden Arabian dunes suitable for short luxury or smart mid-range breaks.',
    '/assets/images/cat-historical.jpg', 'Nov - Mar', 4, 7, 5800, 10500, 24000,
    25.2048, 55.2708, 4.7, TRUE, FALSE,
    '["Burj Khalifa Observation","Al Fahidi Historic District","Desert Dune Safari","Dubai Marina Cruise","Dubai Frame"]'::jsonb,
    '["Alserkal Avenue Arts","Hatta Mountain Dam","Kite Beach Quiet Walk"]'::jsonb,
    '["city","deserts","adventure","romantic","cultural"]'::jsonb
  ),
  (
    'switzerland', 'Interlaken & Alps', 'Bernese Oberland', 'Switzerland', 'international',
    'Turquoise alpine lakes, glacier railways and storybook mountain villages.',
    'Surrounded by Lake Thun and Lake Brienz, Interlaken is the quintessential scenic rail base for serene alpine sightseeing.',
    '/assets/images/cat-mountains.jpg', 'May - Sep', 5, 10, 11500, 18500, 36000,
    46.6863, 7.8632, 4.9, TRUE, FALSE,
    '["Harder Kulm Viewpoint","Lake Brienz Cruise","Lauterbrunnen Valley","Grindelwald First","Jungfraujoch Alpine Pass"]'::jsonb,
    '["Iseltwald Pier","Giessbach Falls Trail","Spiez Castle Promenade"]'::jsonb,
    '["mountains","snow","lakes","romantic","adventure"]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

-- Clearly labeled Demo Testimonials (as required until genuine user reviews are collected)
INSERT INTO reviews (author_name, author_label, rating, comment, is_demo)
SELECT * FROM (VALUES
  ('Aarav Mehta', 'Demo Testimonial · Solo Traveller', 5, 'TRIPZEN helped me stretch a ₹12,000 budget into a calm 4-day Rishikesh itinerary without skipping comfortable stays or good vegetarian food.', TRUE),
  ('Priya & Rohan Nair', 'Demo Testimonial · Couple', 5, 'Instead of rushing 10 attractions a day, the planner gave us relaxed mornings, clear transport comparisons and an honest emergency buffer.', TRUE),
  ('Meera Kulkarni', 'Demo Testimonial · Family Planner', 5, 'Having pure-veg and Jain-safe meal filtering built right into the itinerary saved us hours of research during our Rajasthan trip.', TRUE)
) AS v(author_name, author_label, rating, comment, is_demo)
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE is_demo = TRUE);
