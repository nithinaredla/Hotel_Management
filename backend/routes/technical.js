// routes/technical.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { reportIssue } = require('../controllers/technicalController');
const { checkIdempotency } = require('../middleware/idempotencyMiddleware');

router.post('/', auth,checkIdempotency, reportIssue);

module.exports = router;
