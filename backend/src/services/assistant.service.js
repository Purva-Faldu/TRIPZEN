'use strict';

/**
 * YatraSetu AI Travel Assistant Service
 * - Server-side only (never exposes API keys to the browser).
 * - Supports OpenAI-compatible APIs & Google Gemini when configured.
 * - Includes an intelligent context-aware fallback engine when AI keys are unset.
 */

const env = require('../config/env');
const logger = require('../config/logger');
const { DEST_BY_SLUG } = require('../models/catalog.data');

function buildSystemPrompt(tripContext) {
  const ctxSummary = tripContext
    ? JSON.stringify({
        title: tripContext.title,
        destination: tripContext.destination?.name,
        scope: tripContext.destination?.scope,
        durationDays: tripContext.preferences?.durationDays,
        budgetInr: tripContext.budget?.totalBudgetInr,
        estimatedInr: tripContext.budget?.estimatedTotalInr,
        travellers: tripContext.budget?.travellers,
        accommodationType: tripContext.preferences?.accommodationType,
        foodPreference: tripContext.preferences?.foodPreference,
        preferredTransport: tripContext.preferences?.preferredTransport,
        hiddenPlaces: tripContext.destination?.hiddenPlaces,
      })
    : 'No active trip selected yet.';

  return [
    'You are YatraSetu AI Travel Assistant, a calm, practical, budget-conscious travel planner.',
    'Always respect dietary preferences (especially Pure Veg, Jain, Vegan).',
    'Never fabricate live ticket availability, real-time prices, or booking URLs. Label cost figures as estimates.',
    'Keep answers concise, actionable, and formatted with clear bullet points in INR (₹).',
    `Current trip context: ${ctxSummary}`,
  ].join('\n');
}

async function callOpenAI(message, history, systemPrompt) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...(history || []).slice(-6),
    { role: 'user', content: message },
  ];

  const endpoint = `${env.aiBaseUrl.replace(/\/+$/, '')}/chat/completions`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.aiApiKey}`,
    },
    body: JSON.stringify({
      model: env.aiModel,
      messages,
      temperature: 0.6,
      max_tokens: 500,
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!resp.ok) throw new Error(`AI upstream HTTP ${resp.status}`);
  const data = await resp.json();
  return data?.choices?.[0]?.message?.content?.trim() || '';
}

async function callGemini(message, history, systemPrompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
  const contents = [
    ...(history || []).slice(-6).map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.6, maxOutputTokens: 500 },
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

function smartFallbackReply(message, tripContext) {
  const q = message.toLowerCase();
  const destName = tripContext?.destination?.name || 'your destination';
  const destSlug = tripContext?.destination?.slug;
  const catalogDest = destSlug ? DEST_BY_SLUG.get(destSlug) : null;
  const currentBudget = tripContext?.budget?.totalBudgetInr || 15000;
  const estTotal = tripContext?.budget?.estimatedTotalInr || currentBudget;
  const days = tripContext?.preferences?.durationDays || 4;
  const food = tripContext?.preferences?.foodPreference || 'vegetarian';
  const hidden = catalogDest?.hiddenPlaces || tripContext?.destination?.hiddenPlaces || ['quiet sunrise viewpoints', 'local artisan lanes'];

  const amountMatch = q.match(/(?:₹|rs\.?|inr)?\s*(\d[\d,]{3,6})/i);
  const requestedBudget = amountMatch ? Number(amountMatch[1].replace(/,/g, '')) : null;

  if (requestedBudget && (q.includes('complete') || q.includes('budget') || q.includes('in ') || q.includes('under'))) {
    const canDo = requestedBudget >= estTotal * 0.78;
    return {
      reply: canDo
        ? `Yes — a ₹${requestedBudget.toLocaleString('en-IN')} plan for ${destName} looks achievable with smart trade-offs (sample estimate).\n\n• Current estimate: ₹${estTotal.toLocaleString('en-IN')} (${days} days)\n• Switch accommodation to a hostel or homestay to cut ~25–35% of stay costs.\n• Choose Train or Bus over flights/private car where available.\n• Focus on local/budget ${food.replace('_', ' ')} eateries and free-entry viewpoints.\n• Keep at least 8–10% (≈ ₹${Math.round(requestedBudget * 0.08).toLocaleString('en-IN')}) as an emergency buffer.`
        : `At ₹${requestedBudget.toLocaleString('en-IN')}, the current ${days}-day ${destName} estimate (₹${estTotal.toLocaleString('en-IN')}) is quite tight.\n\n• Shorten the trip by 1–2 days to immediately trim stay & food costs.\n• Downgrade to a hostel/camping stay and use train or bus transit.\n• Or consider a closer budget-friendly destination like Rishikesh or Jaipur.`,
      suggestedPatch: { budget: requestedBudget, budgetBasis: 'total', accommodationType: requestedBudget < estTotal ? 'hostel' : tripContext?.preferences?.accommodationType },
    };
  }

  if (q.includes('cheaper hotel') || q.includes('hotel') || q.includes('stay') || q.includes('accommodation')) {
    return {
      reply: `Ways to lower accommodation costs in ${destName} (estimated):\n\n• Switch from your current tier to a **Budget Hotel**, **Homestay**, or **Hostel** — typically saves 25% to 55% per night.\n• Book slightly outside the busiest tourist square (1.5–3 km away) for calmer rooms and better value.\n• Check our Hotels tab for sample lower-tier options already matched to your budget.`,
      suggestedPatch: { accommodationType: 'hostel' },
    };
  }

  if (q.includes('transport') || q.includes('flight') || q.includes('train') || q.includes('bus') || q.includes('expensive')) {
    return {
      reply: `Transport optimization tips for ${destName}:\n\n• If your plan uses a flight or private car, compare **Train** or **Bus** in the Transport tab — round-trip savings are often substantial for domestic trips.\n• Once you arrive, combine local public transit with short auto rides instead of keeping a full-day private cab.\n• Reminder: Displayed fares are planning estimates, not live ticket prices.`,
      suggestedPatch: { preferredTransport: tripContext?.destination?.scope === 'international' ? 'flight' : 'train' },
    };
  }

  if (q.includes('adventure') || q.includes('thrill') || q.includes('trek') || q.includes('raft')) {
    return {
      reply: `Adding more adventure to ${destName}:\n\n• Regenerate your plan with the **Adventure** style enabled so the itinerary prioritizes active morning slots (treks, rafting, kayaking, or safaris) while still protecting midday rest.\n• Keep an extra ₹500–₹1,200/person buffer for safety gear or local guide permits.`,
      suggestedPatch: { travelStyles: [...new Set([...(tripContext?.preferences?.travelStyles || []), 'adventure'])] },
    };
  }

  if (q.includes('relax') || q.includes('calm') || q.includes('slow') || q.includes('less rushed')) {
    return {
      reply: `Making your ${destName} plan more relaxed:\n\n• Switch travel style to **Relaxed** to add dedicated 2-hour midday rest periods and limit sightseeing to 2 anchor spots per day.\n• Keep Day 1 light around check-in and enjoy an unrushed sunset walk instead of packed back-to-back stops.`,
      suggestedPatch: { travelStyles: ['relaxed', 'less_crowded'] },
    };
  }

  if (q.includes('hidden') || q.includes('offbeat') || q.includes('secret') || q.includes('less crowded')) {
    return {
      reply: `Quieter & hidden gems near ${destName} to consider:\n\n${hidden.map((p) => `• **${p}** — ideal for calm mornings or golden-hour photography.`).join('\n')}\n\nEnable the **Less Crowded Places** preference and regenerate to weave these directly into your daily schedule.`,
      suggestedPatch: { travelStyles: [...new Set([...(tripContext?.preferences?.travelStyles || []), 'less_crowded'])] },
    };
  }

  const daysMatch = q.match(/(\d{1,2})\s*days?/);
  if (daysMatch && (q.includes('change') || q.includes('extend') || q.includes('shorten') || q.includes('from'))) {
    const newDays = Math.min(30, Math.max(1, Number(daysMatch[1])));
    return {
      reply: `I can update your ${destName} itinerary to **${newDays} days**!\n\nClick **Apply Change & Regenerate** below to recalculate accommodation nights, daily food budgets, rest time, and sightseeing across all ${newDays} days.`,
      suggestedPatch: { durationDays: newDays },
    };
  }

  return {
    reply: `I'm your YatraSetu Assistant (running in smart built-in mode right now while no live AI API key is configured).\n\nFor your **${days}-day ${destName}** plan (₹${estTotal.toLocaleString('en-IN')} est. / ₹${currentBudget.toLocaleString('en-IN')} budget), try asking:\n• "Can I complete this trip in ₹10,000?"\n• "Suggest cheaper hotels."\n• "Replace expensive transportation."\n• "Add more adventure activities."\n• "Make my trip more relaxed."\n• "Suggest hidden places."\n• "Change my itinerary from ${days} days to ${Math.min(30, days + 2)} days."`,
    suggestedPatch: null,
  };
}

async function chatWithAssistant({ message, tripContext, history }) {
  const systemPrompt = buildSystemPrompt(tripContext);

  if (env.aiProvider === 'openai' && env.aiApiKey) {
    try {
      const reply = await callOpenAI(message, history, systemPrompt);
      if (reply) return { reply, provider: 'openai', suggestedPatch: null };
    } catch (err) {
      logger.warn('OpenAI assistant request failed; using smart fallback', { error: err.message });
    }
  } else if (env.aiProvider === 'gemini' && env.geminiApiKey) {
    try {
      const reply = await callGemini(message, history, systemPrompt);
      if (reply) return { reply, provider: 'gemini', suggestedPatch: null };
    } catch (err) {
      logger.warn('Gemini assistant request failed; using smart fallback', { error: err.message });
    }
  }

  const fallback = smartFallbackReply(message, tripContext);
  return {
    reply: fallback.reply,
    suggestedPatch: fallback.suggestedPatch,
    provider: 'fallback',
  };
}

module.exports = { chatWithAssistant, smartFallbackReply };
