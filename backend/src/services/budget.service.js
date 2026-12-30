'use strict';

/**
 * YatraSetu Budget Calculation & Optimization Engine
 * Produces realistic 8-bucket breakdowns and NEVER silently exceeds the user's budget.
 */

const ROOM_FACTOR = {
  single: 1,
  double: 1,
  multiple: 2,
};

const ACCOMMODATION_NIGHTLY_MULTIPLIER = {
  hostel: 0.48,
  camping: 0.55,
  budget: 0.72,
  homestay: 0.85,
  standard: 1.15,
  resort: 1.65,
  premium: 1.9,
  luxury: 3.1,
};

const DINING_DAILY_PER_PERSON = {
  street_food: 280,
  local: 420,
  budget: 520,
  hotel_meals: 900,
  premium: 1650,
};

const TRANSPORT_LABELS = {
  bus: 'Bus',
  train: 'Train',
  flight: 'Flight',
  private_car: 'Private Car',
  rental_car: 'Rental Car',
  bike: 'Bike',
  self_drive: 'Self-drive',
  public_transport: 'Local Public Transport',
};

function computeRoomsNeeded(adults, children, roomType) {
  const effectiveGuests = adults + children * 0.5;
  if (roomType === 'multiple') return Math.max(2, Math.ceil(effectiveGuests / 2));
  if (roomType === 'single') return Math.max(1, Math.ceil(adults));
  return Math.max(1, Math.ceil(effectiveGuests / 2.2));
}

function resolveTotalBudget(budget, budgetBasis, travellers) {
  const numeric = Math.max(1000, Math.round(Number(budget) || 0));
  if (budgetBasis === 'per_person') {
    return numeric * Math.max(1, travellers);
  }
  return numeric;
}

function estimateTransportTotal(destination, mode, adults, children) {
  const baseTable = destination.baseTransport || {};
  let perPerson = baseTable[mode];

  if (!perPerson || perPerson <= 0) {
    // International/island fallback to flight if requested mode is unavailable
    perPerson = baseTable.flight || baseTable.train || 1500;
  }

  // Private vehicles charge per vehicle (up to 4 passengers) instead of strictly per head
  if (['private_car', 'rental_car', 'self_drive'].includes(mode)) {
    const vehicles = Math.max(1, Math.ceil((adults + children * 0.7) / 4));
    return Math.round(perPerson * vehicles);
  }
  if (mode === 'bike') {
    const bikes = Math.max(1, Math.ceil(adults / 2));
    return Math.round(perPerson * bikes);
  }
  const billablePax = adults + children * 0.75;
  return Math.round(perPerson * billablePax);
}

function estimateDailyFoodPerPerson(diningStyles, destination) {
  const styles = Array.isArray(diningStyles) && diningStyles.length > 0 ? diningStyles : ['local', 'budget'];
  const avg = styles.reduce((sum, s) => sum + (DINING_DAILY_PER_PERSON[s] || 500), 0) / styles.length;
  const intlFactor = destination.scope === 'international' ? 2.15 : 1;
  return Math.round(avg * intlFactor);
}

function calculateBudgetBreakdown(input, destination) {
  const adults = Math.max(1, Number(input.adults) || 1);
  const children = Math.max(0, Number(input.children) || 0);
  const travellers = adults + children;
  const days = Math.max(1, Math.min(30, Number(input.durationDays) || 4));
  const nights = Math.max(0, days - 1);
  const totalBudget = resolveTotalBudget(input.budget, input.budgetBasis, travellers);

  const preferredMode = input.preferredTransport || (input.transportModes && input.transportModes[0]) || 'train';
  const transportTotal = estimateTransportTotal(destination, preferredMode, adults, children);

  const rooms = computeRoomsNeeded(adults, children, input.roomType || 'double');
  const roomMult = ROOM_FACTOR[input.roomType || 'double'] ? 1 : 1;
  const stayMult = ACCOMMODATION_NIGHTLY_MULTIPLIER[input.accommodationType] || 1;
  const baseRoomRate = destination.dailyBudgetMid * 0.55;
  const nightlyPerRoom = Math.max(
    destination.scope === 'international' ? 1800 : 550,
    Math.round(baseRoomRate * stayMult * roomMult)
  );
  const accommodationTotal = nights > 0 ? nightlyPerRoom * rooms * nights : 0;

  const foodDailyPerPax = estimateDailyFoodPerPerson(input.diningStyles, destination);
  const foodTotal = Math.round(foodDailyPerPax * (adults + children * 0.6) * days);

  const intlScale = destination.scope === 'international' ? 2.1 : 1;
  const styleSet = new Set(input.travelStyles || []);
  const sightseeingPerPaxDay = styleSet.has('relaxed') ? 160 : 240;
  const activitiesPerPaxDay = styleSet.has('adventure') ? 480 : styleSet.has('luxury') ? 680 : 250;
  const localTransportPerDay = destination.scope === 'international' ? 950 : 320;
  const shoppingPerPax = styleSet.has('shopping') ? 1500 : Math.round(totalBudget * 0.05 / Math.max(1, travellers));

  let sightseeingTotal = Math.round(sightseeingPerPaxDay * intlScale * (adults + children * 0.5) * days);
  let activitiesTotal = Math.round(activitiesPerPaxDay * intlScale * (adults + children * 0.5) * Math.max(1, days - 1));
  let localTransportTotal = Math.round(localTransportPerDay * Math.max(1, Math.ceil(travellers / 3)) * days);
  let shoppingTotal = Math.round(Math.min(shoppingPerPax * travellers, totalBudget * 0.1));
  let emergencyBuffer = Math.round(totalBudget * 0.1);

  // If raw estimate exceeds budget, apply smart gentle optimization FIRST for discretionary buckets
  let rawSum =
    transportTotal +
    accommodationTotal +
    foodTotal +
    sightseeingTotal +
    activitiesTotal +
    localTransportTotal +
    shoppingTotal +
    emergencyBuffer;

  const optimizedNotes = [];
  if (rawSum > totalBudget) {
    // Trim shopping & activities gently to stay comfortable without reducing core safety
    const discretionaryTarget = Math.max(0, Math.round(totalBudget * 0.04));
    if (shoppingTotal > discretionaryTarget) {
      shoppingTotal = discretionaryTarget;
      optimizedNotes.push('Reduced shopping allowance to prioritize essential stay, food and transport costs.');
    }
    const minBuffer = Math.max(500, Math.round(totalBudget * 0.08));
    if (emergencyBuffer > minBuffer) {
      emergencyBuffer = minBuffer;
    }
    rawSum =
      transportTotal +
      accommodationTotal +
      foodTotal +
      sightseeingTotal +
      activitiesTotal +
      localTransportTotal +
      shoppingTotal +
      emergencyBuffer;
  }

  // If STILL tight, scale sightseeing/activities toward free/low-cost local highlights
  if (rawSum > totalBudget) {
    const gap = rawSum - totalBudget;
    const maxActivTrim = Math.round(activitiesTotal * 0.55);
    const maxSightTrim = Math.round(sightseeingTotal * 0.4);
    const trimActiv = Math.min(gap, maxActivTrim);
    activitiesTotal -= trimActiv;
    const trimSight = Math.min(gap - trimActiv, maxSightTrim);
    sightseeingTotal -= trimSight;
    if (trimActiv + trimSight > 0) {
      optimizedNotes.push('Focused more on scenic free-entry attractions and walking trails to protect your budget.');
    }
    rawSum =
      transportTotal +
      accommodationTotal +
      foodTotal +
      sightseeingTotal +
      activitiesTotal +
      localTransportTotal +
      shoppingTotal +
      emergencyBuffer;
  }

  const isSufficient = rawSum <= totalBudget;
  const shortfall = isSufficient ? 0 : rawSum - totalBudget;
  const remainingBudget = isSufficient ? totalBudget - rawSum : 0;

  const alternatives = [];
  if (!isSufficient) {
    // Concrete, honest suggestions when budget falls short
    if (preferredMode === 'flight' && destination.baseTransport?.train > 0) {
      const trainCost = estimateTransportTotal(destination, 'train', adults, children);
      const saving = transportTotal - trainCost;
      if (saving > 0) {
        alternatives.push({
          type: 'transport',
          title: 'Switch from Flight to Train',
          estimatedSavingInr: saving,
          description: `Estimated round-trip savings of ₹${saving.toLocaleString('en-IN')} by travelling via train instead of flight.`,
        });
      }
    } else if (preferredMode === 'private_car' && destination.baseTransport?.train > 0) {
      const trainCost = estimateTransportTotal(destination, 'train', adults, children);
      const saving = transportTotal - trainCost;
      if (saving > 0) {
        alternatives.push({
          type: 'transport',
          title: 'Switch from Private Car to Train',
          estimatedSavingInr: saving,
          description: `Save approximately ₹${saving.toLocaleString('en-IN')} by taking the train and using local transit on arrival.`,
        });
      }
    }

    if (['luxury', 'premium', 'resort', 'standard'].includes(input.accommodationType)) {
      const downgradeNightly = Math.round(baseRoomRate * ACCOMMODATION_NIGHTLY_MULTIPLIER.budget);
      const saving = Math.max(0, (nightlyPerRoom - downgradeNightly) * rooms * nights);
      if (saving > 0) {
        alternatives.push({
          type: 'accommodation',
          title: 'Move to Budget Hotel or Homestay',
          estimatedSavingInr: saving,
          description: `Switching to a verified-style budget stay or homestay saves roughly ₹${saving.toLocaleString('en-IN')} across ${nights} night(s).`,
        });
      }
    }

    if (days >= 3) {
      const perDayCost = nights > 0 ? Math.round((accommodationTotal + foodTotal + localTransportTotal) / days) : 0;
      alternatives.push({
        type: 'duration',
        title: `Shorten Trip from ${days} to ${days - 1} Days`,
        estimatedSavingInr: perDayCost,
        description: `Trimming 1 day reduces stay, meal and local transit expenses by approximately ₹${perDayCost.toLocaleString('en-IN')}.`,
      });
    }

    if (destination.scope === 'international') {
      alternatives.push({
        type: 'destination',
        title: 'Consider a Domestic Alternative',
        estimatedSavingInr: Math.max(shortfall, Math.round(totalBudget * 0.4)),
        description: `${destination.name} international airfare and daily costs exceed your target. Consider Goa, Rishikesh, Manali, or Jaipur for a rich experience within budget.`,
      });
    } else {
      alternatives.push({
        type: 'budget',
        title: `Increase Budget to ₹${(Math.ceil(rawSum / 500) * 500).toLocaleString('en-IN')}`,
        estimatedSavingInr: 0,
        description: `Raising the total budget by ₹${shortfall.toLocaleString('en-IN')} comfortably covers all selected preferences including a 10% emergency buffer.`,
      });
    }
  }

  const foodLabel = (input.foodPreference || 'vegetarian').replace(/_/g, ' ');
  const stayLabel = input.accommodationType || 'budget';

  const lineItems = [
    { category: 'transportation', label: 'Transportation', amountInr: transportTotal, notes: `Round-trip est. via ${TRANSPORT_LABELS[preferredMode] || preferredMode}` },
    { category: 'accommodation', label: 'Accommodation', amountInr: accommodationTotal, notes: `${nights} night(s) × ${rooms} room(s) (${stayLabel})` },
    { category: 'food', label: 'Food', amountInr: foodTotal, notes: `${foodLabel} meals for ${travellers} traveller(s)` },
    { category: 'sightseeing', label: 'Sightseeing', amountInr: sightseeingTotal, notes: 'Entry tickets & heritage/nature viewpoints' },
    { category: 'activities', label: 'Activities', amountInr: activitiesTotal, notes: 'Experiences, boating, guided walks & passes' },
    { category: 'local_transport', label: 'Local Transportation', amountInr: localTransportTotal, notes: 'Autos, cabs, buses or scooter rentals on ground' },
    { category: 'shopping', label: 'Shopping Allowance', amountInr: shoppingTotal, notes: 'Local crafts, souvenirs & essentials' },
    { category: 'emergency_buffer', label: 'Emergency Buffer', amountInr: emergencyBuffer, notes: 'Safety cushion for unexpected expenses' },
  ].map((item) => ({
    ...item,
    sharePercent: rawSum > 0 ? Number(((item.amountInr / rawSum) * 100).toFixed(1)) : 0,
  }));

  return {
    totalBudgetInr: totalBudget,
    budgetBasis: input.budgetBasis || 'total',
    estimatedTotalInr: rawSum,
    remainingBudgetInr: remainingBudget,
    shortfallInr: shortfall,
    isSufficient,
    costPerPersonInr: Math.round(rawSum / travellers),
    dailyAverageInr: Math.round(rawSum / days),
    roomsNeeded: rooms,
    nights,
    travellers,
    nightlyRateEstInr: nightlyPerRoom,
    foodDailyPerPersonInr: foodDailyPerPax,
    lineItems,
    optimizedNotes,
    alternatives,
    dataNotice: 'All costs are realistic planning estimates, not live ticket, hotel, or booking quotes.',
  };
}

module.exports = {
  calculateBudgetBreakdown,
  estimateTransportTotal,
  computeRoomsNeeded,
  resolveTotalBudget,
  TRANSPORT_LABELS,
};
