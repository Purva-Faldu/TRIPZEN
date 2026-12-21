'use strict';

const { z } = require('zod');

const assistantChatSchema = z.object({
  message: z.string().min(1, 'Please enter a question.').max(1200, 'Message is too long.'),
  tripId: z.string().max(100).optional().nullable(),
  tripContext: z.record(z.any()).optional().nullable(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(12)
    .optional(),
});

module.exports = { assistantChatSchema };
