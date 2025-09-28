// routes/services.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { checkIdempotency, saveIdempotencyResponse } = require('../middleware/idempotencyMiddleware');
const { createCleanRoom } = require('../controllers/servicesController');

router.post('/clean-room', auth, checkIdempotency, async (req, res, next) => {
  // wrapper so we can save idempotency response after controller returns
  try {
    const result = await createCleanRoom(req, res);
    // createCleanRoom returns the response object; save if idempotency key exists
    if (req.idempotencyKey) {
      await saveIdempotencyResponse(req.idempotencyKey, req.method, req.originalUrl, result);
    }
  } catch (e) { next(e); }
});

module.exports = router;
