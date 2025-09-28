// routes/reservations.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { checkout, toggleDnd, listCleanServices } = require('../controllers/reservationsController');

router.post('/:id/checkout', auth, checkout);
router.patch('/:id/dnd', auth, toggleDnd); // body: { is_active: true/false }
router.get('/:id/services/clean-room', auth, listCleanServices);

module.exports = router;
