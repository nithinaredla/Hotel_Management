// routes/feedback.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { checkIdempotency, saveIdempotencyResponse } = require('../middleware/idempotencyMiddleware');
const { submitFeedback } = require('../controllers/feedbackController');

router.post('/', auth, checkIdempotency, async (req, res, next) => {
  try {
    const response = await submitFeedback(req, res);
    if (req.idempotencyKey) {
      await saveIdempotencyResponse(req.idempotencyKey, req.method, req.originalUrl, response);
    }
  } catch (e) { next(e); }
});

module.exports = router;
