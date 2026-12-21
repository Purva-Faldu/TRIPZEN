'use strict';

const { chatWithAssistant } = require('../services/assistant.service');
const tripModel = require('../models/trip.model');
const { asyncHandler } = require('../middleware/errorHandler');

const chat = asyncHandler(async (req, res) => {
  const { message, tripId, tripContext, history } = req.body;
  let context = tripContext || null;

  if (!context && tripId && req.user) {
    const saved = await tripModel.getTripById(tripId);
    if (saved && saved.userId === req.user.id) {
      context = saved;
    }
  }

  const result = await chatWithAssistant({ message, tripContext: context, history });
  res.json({
    success: true,
    data: result,
  });
});

module.exports = { chat };
