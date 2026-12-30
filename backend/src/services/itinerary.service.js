'use strict';

/**
 * YatraSetu Smart Itinerary Generation Engine
 * Builds realistic, well-paced day-wise schedules with free time, rest windows,
 * realistic local travel times, strict dietary meal matches, and honest budgets.
 */

const { DESTINATIONS, DEST_BY_SLUG } = require('../models/catalog.data');
const { calculateBudgetBreakdown, TRANSPORT_LABELS } = require('./budget.service');
const { recommendHotels, recommendRestaurants, compareTransportOptions } = require('./recommendation.service');

function selectDestination(input) {
  const scope = input.destinationScope || 'domestic';

  if (input.destinationMode === 'specific') {
    if (input.destinationSlug) {
      const bySlug = DEST_BY_SLUG.get(input.destinationSlug);
      if (bySlug) return bySlug;
    }
    if (input.destinationQuery) {
      const q = input.destinationQuery.toLowerCase();
      const matched = DESTINATIONS.find(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.stateOrRegion.toLowerCase().includes(q) ||
          d.country.toLowerCase().includes(q)
      );
      if (matched) return matched;
    }
  }

  // Open to suggestions: rank by category match + budget compatibility
  const desiredCats = new Set(input.categories || []);
  const totalBudget = input.budgetBasis === 'per_person'
    ? input.budget * (input.adults + input.children)
    : input.budget;
  const dailyBudgetPerPerson = totalBudget / Math.max(1, (input.adults + input.children) * input.durationDays);

  const scopeList = DESTINATIONS.filter((d) => d.scope === scope);
  const pool = scopeList.length ? scopeList : DESTINATIONS;
  let bestDest = pool[0];
  let bestScore = -Infinity;

  for (let i = 0; i < pool.length; i++) {
    const dest = pool[i];
    let catOverlap = 0;
    for (let j = 0; j < dest.categories.length; j++) {
      if (desiredCats.has(dest.categories[j])) catOverlap += 1;
    }
    const budgetScore = dailyBudgetPerPerson >= dest.dailyBudgetMin ? 2 : 0;
    const comfortScore = dailyBudgetPerPerson >= dest.dailyBudgetMid ? 1 : 0;
    const score = catOverlap * 3 + budgetScore + comfortScore + (dest.rating || 4) * 0.2;
    if (score > bestScore) {
      bestScore = score;
      bestDest = dest;
    }
  }

  return bestDest;
}

function generateTripPlan(input) {
  const destination = selectDestination(input);
  const budget = calculateBudgetBreakdown(input, destination);
  const hotels = recommendHotels(destination, input, budget);
  const restaurants = recommendRestaurants(destination, input);
  const transport = compareTransportOptions(destination, input);

  const days = Math.max(1, Math.min(30, Number(input.durationDays) || 4));
  const travellers = budget.travellers;
  const styleSet = new Set(input.travelStyles || ['balanced']);
  const isRelaxed = styleSet.has('relaxed');
  const preferHidden = styleSet.has('less_crowded');
  const preferredTransportLabel = TRANSPORT_LABELS[input.preferredTransport] || input.preferredTransport || 'Train';

  // O(K) linear partition: prioritize attractions matching user's style/categories
  const interestTags = new Set([...(input.categories || []), ...(input.travelStyles || [])]);
  const preferredAttractions = [];
  const otherAttractions = [];
  for (const attr of destination.attractions) {
    if (interestTags.has(attr.tag)) preferredAttractions.push(attr);
    else otherAttractions.push(attr);
  }
  const poolAttractions = [...preferredAttractions, ...otherAttractions];

  const restList = restaurants.recommendations;
  const pickRest = (idx) => restList[idx % restList.length];
  const perMealGroupCost = (rest) => Math.round(rest.estimatedMealCostInr * (input.adults + input.children * 0.6));
  const localCabEst = destination.scope === 'international' ? 420 : 160;
  const lineItemByCat = new Map(budget.lineItems.map((i) => [i.category, i.amountInr]));
  const dailyFoodTarget = Math.round((lineItemByCat.get('food') || 0) / days);
  const dailyLocalTarget = Math.round((lineItemByCat.get('local_transport') || 0) / days);

  // Use a non-repeating index cursor so multi-day trips feel varied and authentic
  let attractionIdx = 0;
  const nextAttraction = () => {
    const item = poolAttractions[attractionIdx % poolAttractions.length];
    attractionIdx += 1;
    return item;
  };

  const itinerary = [];
  const baseDate = input.startDate ? new Date(input.startDate) : null;

  for (let day = 1; day <= days; day++) {
    const dateLabel = baseDate && !Number.isNaN(baseDate.getTime())
      ? new Date(baseDate.getTime() + (day - 1) * 86400000).toISOString().slice(0, 10)
      : null;

    const activities = [];
    let dayTheme = '';
    let restNote = '';

    if (days === 1) {
      dayTheme = `Essential ${destination.name} Day Trip`;
      restNote = 'Unrushed single-day loop with built-in lunch and sunset breaks.';
      const a1 = nextAttraction();
      const a2 = nextAttraction();
      const rLunch = pickRest(0);
      const rDinner = pickRest(1);

      activities.push(
        { timeSlot: '07:00 AM', title: `Arrival in ${destination.name}`, activityType: 'travel', locationName: destination.name, description: `Arrive via ${preferredTransportLabel} and freshen up.`, travelTimeMinutes: 30, transportMode: preferredTransportLabel, foodRecommendation: 'Light breakfast en route', estimatedCostInr: Math.round(dailyLocalTarget * 0.35), lat: destination.lat, lng: destination.lng },
        { timeSlot: '09:30 AM', title: a1.name, activityType: a1.type, locationName: a1.area, description: `Explore ${a1.name} at a comfortable pace.`, travelTimeMinutes: 25, transportMode: 'Local transit', foodRecommendation: null, estimatedCostInr: Math.round(a1.cost * travellers), lat: a1.lat, lng: a1.lng },
        { timeSlot: '01:00 PM', title: `Lunch at ${rLunch.name}`, activityType: 'meal', locationName: rLunch.location, description: `${rLunch.dietaryLabel} · ${rLunch.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rLunch.recommendedDishes[0], estimatedCostInr: Math.min(perMealGroupCost(rLunch), Math.round(dailyFoodTarget * 0.5)), lat: rLunch.lat, lng: rLunch.lng },
        { timeSlot: '03:30 PM', title: a2.name, activityType: a2.type, locationName: a2.area, description: `Scenic afternoon visit followed by a relaxed pause.`, travelTimeMinutes: 25, transportMode: 'Local transit', foodRecommendation: null, estimatedCostInr: Math.round(a2.cost * travellers), lat: a2.lat, lng: a2.lng },
        { timeSlot: '06:30 PM', title: `Early Dinner at ${rDinner.name}`, activityType: 'meal', locationName: rDinner.location, description: `${rDinner.dietaryLabel} · ${rDinner.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rDinner.recommendedDishes[0], estimatedCostInr: Math.min(perMealGroupCost(rDinner), Math.round(dailyFoodTarget * 0.5)), lat: rDinner.lat, lng: rDinner.lng },
        { timeSlot: '08:30 PM', title: 'Return Journey', activityType: 'travel', locationName: `${destination.name} Hub`, description: `Head back via ${preferredTransportLabel}.`, travelTimeMinutes: 30, transportMode: preferredTransportLabel, foodRecommendation: null, estimatedCostInr: Math.round(dailyLocalTarget * 0.35), lat: destination.lat, lng: destination.lng }
      );
    } else if (day === 1) {
      dayTheme = `Arrival & Gentle First Impressions`;
      restNote = 'Light Day 1 schedule so you recover from transit without rushing.';
      const a1 = nextAttraction();
      const rLunch = pickRest(0);
      const rDinner = pickRest(1);

      activities.push(
        { timeSlot: '10:00 AM', title: `Travel & Arrival in ${destination.name}`, activityType: 'travel', locationName: `${destination.name} Arrival Hub`, description: `Arrive via ${preferredTransportLabel}. Keep essentials handy and transfer comfortably to your stay.`, travelTimeMinutes: 35, transportMode: preferredTransportLabel, foodRecommendation: 'Hydration & light snack on arrival', estimatedCostInr: Math.round(dailyLocalTarget * 0.4), lat: destination.lat, lng: destination.lng },
        { timeSlot: '12:00 PM', title: `Check-in: ${hotels.recommendations[0]?.name || destination.name + ' Stay'}`, activityType: 'checkin', locationName: hotels.recommendations[0]?.location || `Central ${destination.name}`, description: 'Drop bags, freshen up, and take a 30–45 minute rest break.', travelTimeMinutes: 20, transportMode: 'Auto / Cab', foodRecommendation: null, estimatedCostInr: 0, lat: hotels.recommendations[0]?.lat || destination.lat, lng: hotels.recommendations[0]?.lng || destination.lng },
        { timeSlot: '01:15 PM', title: `Lunch at ${rLunch.name}`, activityType: 'meal', locationName: rLunch.location, description: `${rLunch.dietaryLabel} · Recommended: ${rLunch.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rLunch.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.45), lat: rLunch.lat, lng: rLunch.lng },
        { timeSlot: '04:00 PM', title: a1.name, activityType: a1.type, locationName: a1.area, description: `Easy nearby sightseeing to get oriented with ${destination.name}.`, travelTimeMinutes: 20, transportMode: 'Local cab / Walk', foodRecommendation: 'Evening tea or fresh juice nearby', estimatedCostInr: Math.round(a1.cost * travellers) + Math.round(localCabEst * 0.5), lat: a1.lat, lng: a1.lng },
        { timeSlot: '07:30 PM', title: `Dinner at ${rDinner.name}`, activityType: 'meal', locationName: rDinner.location, description: `${rDinner.dietaryLabel} · ${rDinner.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rDinner.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.55), lat: rDinner.lat, lng: rDinner.lng }
      );
    } else if (day === days) {
      dayTheme = `Slow Morning, Final Views & Departure`;
      restNote = 'Leaves comfortable buffer time for checkout, souvenir stops and return transit.';
      const aFinal = nextAttraction();
      const rBreak = pickRest(day);
      const rLunch = pickRest(day + 1);

      activities.push(
        { timeSlot: '08:00 AM', title: `Breakfast at ${rBreak.name}`, activityType: 'meal', locationName: rBreak.location, description: `${rBreak.dietaryLabel} · Relaxed morning meal before packing.`, travelTimeMinutes: 10, transportMode: 'Walk / Stay', foodRecommendation: rBreak.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.35), lat: rBreak.lat, lng: rBreak.lng },
        { timeSlot: '09:30 AM', title: aFinal.name, activityType: aFinal.type, locationName: aFinal.area, description: 'Unrushed final sightseeing and photo stop before checkout.', travelTimeMinutes: 20, transportMode: 'Auto / Local cab', foodRecommendation: null, estimatedCostInr: Math.round(aFinal.cost * travellers), lat: aFinal.lat, lng: aFinal.lng },
        { timeSlot: '11:30 AM', title: 'Hotel Checkout & Short Local Stroll', activityType: 'checkout', locationName: hotels.recommendations[0]?.location || `Central ${destination.name}`, description: 'Complete checkout, verify luggage, and pick up local keepsakes if desired.', travelTimeMinutes: 15, transportMode: 'Walk', foodRecommendation: null, estimatedCostInr: Math.round(dailyLocalTarget * 0.3), lat: destination.lat, lng: destination.lng },
        { timeSlot: '01:00 PM', title: `Farewell Lunch at ${rLunch.name}`, activityType: 'meal', locationName: rLunch.location, description: `${rLunch.dietaryLabel} · ${rLunch.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Auto / Cab', foodRecommendation: rLunch.recommendedDishes[1] || rLunch.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.45), lat: rLunch.lat, lng: rLunch.lng },
        { timeSlot: '03:30 PM', title: `Return Journey via ${preferredTransportLabel}`, activityType: 'travel', locationName: `${destination.name} Departure Hub`, description: 'Head to the station/airport/highway with 60–90 min buffer before departure.', travelTimeMinutes: 35, transportMode: preferredTransportLabel, foodRecommendation: 'Carry light travel snacks & water', estimatedCostInr: Math.round(dailyLocalTarget * 0.45), lat: destination.lat, lng: destination.lng }
      );
    } else {
      const aMorning = nextAttraction();
      const aAfternoon = nextAttraction();
      const rBreak = pickRest(day);
      const rLunch = pickRest(day + 1);
      const rDinner = pickRest(day + 2);

      // Include a quiet hidden gem on middle days when user requests less-crowded or longer trips
      const hiddenSpot = (preferHidden || day % 3 === 0) && destination.hiddenPlaces?.length
        ? destination.hiddenPlaces[(day - 2) % destination.hiddenPlaces.length]
        : null;

      dayTheme = hiddenSpot
        ? `Hidden Gems & ${aMorning.area}`
        : `${aMorning.area} & ${aAfternoon.area} Exploration`;
      restNote = isRelaxed
        ? 'Includes a 2-hour midday rest break so the day stays restorative.'
        : 'Balanced morning & afternoon rhythm with built-in cafe pause and travel buffers.';

      activities.push(
        { timeSlot: '08:00 AM', title: `Breakfast at ${rBreak.name}`, activityType: 'meal', locationName: rBreak.location, description: `${rBreak.dietaryLabel} · ${rBreak.recommendedDishes[0]}`, travelTimeMinutes: 10, transportMode: 'Walk / Stay', foodRecommendation: rBreak.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.25), lat: rBreak.lat, lng: rBreak.lng },
        { timeSlot: '09:30 AM', title: aMorning.name, activityType: aMorning.type, locationName: aMorning.area, description: `Arrive early for quieter views and cooler weather (~${aMorning.durationHrs} hrs).`, travelTimeMinutes: 25, transportMode: 'Local cab / Transit', foodRecommendation: null, estimatedCostInr: Math.round(aMorning.cost * travellers) + Math.round(dailyLocalTarget * 0.4), lat: aMorning.lat, lng: aMorning.lng },
        { timeSlot: '01:00 PM', title: `Lunch at ${rLunch.name}`, activityType: 'meal', locationName: rLunch.location, description: `${rLunch.dietaryLabel} · ${rLunch.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Auto / Walk', foodRecommendation: rLunch.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.35), lat: rLunch.lat, lng: rLunch.lng },
        { timeSlot: '02:30 PM', title: isRelaxed ? 'Midday Rest & Unwind Time' : 'Free Time & Short Café Pause', activityType: 'leisure', locationName: hotels.recommendations[0]?.location || aMorning.area, description: 'Recharge at your accommodation or enjoy a quiet local tea/coffee before evening outings.', travelTimeMinutes: 15, transportMode: 'Walk', foodRecommendation: 'Herbal tea / regional beverage', estimatedCostInr: 0, lat: destination.lat, lng: destination.lng },
        { timeSlot: '04:30 PM', title: hiddenSpot ? `${hiddenSpot} (Quiet Local Spot)` : aAfternoon.name, activityType: hiddenSpot ? 'sightseeing' : aAfternoon.type, locationName: hiddenSpot ? destination.name : aAfternoon.area, description: hiddenSpot ? `A less-crowded viewpoint near ${destination.name} ideal for calm photography and local charm.` : `Enjoy the golden-hour light and unrushed exploration.`, travelTimeMinutes: 25, transportMode: 'Local cab / Auto', foodRecommendation: null, estimatedCostInr: hiddenSpot ? Math.round(dailyLocalTarget * 0.35) : Math.round(aAfternoon.cost * travellers) + Math.round(dailyLocalTarget * 0.35), lat: aAfternoon.lat, lng: aAfternoon.lng },
        { timeSlot: '07:45 PM', title: `Dinner at ${rDinner.name}`, activityType: 'meal', locationName: rDinner.location, description: `${rDinner.dietaryLabel} · ${rDinner.recommendedDishes.join(', ')}`, travelTimeMinutes: 15, transportMode: 'Walk / Auto', foodRecommendation: rDinner.recommendedDishes[1] || rDinner.recommendedDishes[0], estimatedCostInr: Math.round(dailyFoodTarget * 0.4), lat: rDinner.lat, lng: rDinner.lng }
      );
    }

    const estimatedDayCostInr = activities.reduce((sum, a) => sum + (a.estimatedCostInr || 0), 0);

    itinerary.push({
      dayNumber: day,
      date: dateLabel,
      theme: dayTheme,
      restNote,
      estimatedDayCostInr,
      activities,
    });
  }

  const tripTitle = input.title && input.title.trim().length > 1
    ? input.title.trim()
    : `${days}-Day ${destination.name} ${input.groupType ? input.groupType.charAt(0).toUpperCase() + input.groupType.slice(1) : ''} Plan`.replace(/\s+/g, ' ');

  return {
    title: tripTitle,
    destination: {
      id: destination.id,
      slug: destination.slug,
      name: destination.name,
      stateOrRegion: destination.stateOrRegion,
      country: destination.country,
      scope: destination.scope,
      imageUrl: destination.imageUrl,
      bestSeason: destination.bestSeason,
      shortDescription: destination.shortDescription,
      lat: destination.lat,
      lng: destination.lng,
      rating: destination.rating,
      hiddenPlaces: destination.hiddenPlaces,
      categories: destination.categories,
    },
    preferences: {
      budget: input.budget,
      budgetBasis: input.budgetBasis,
      destinationScope: input.destinationScope,
      destinationMode: input.destinationMode,
      categories: input.categories,
      adults: input.adults,
      children: input.children,
      groupType: input.groupType,
      startDate: input.startDate || null,
      endDate: input.endDate || null,
      accommodationType: input.accommodationType,
      roomType: input.roomType,
      foodPreference: input.foodPreference,
      diningStyles: input.diningStyles,
      transportModes: input.transportModes,
      preferredTransport: input.preferredTransport,
      durationDays: days,
      travelStyles: input.travelStyles,
    },
    budget,
    itinerary,
    hotels,
    restaurants,
    transport,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = { generateTripPlan, selectDestination };
