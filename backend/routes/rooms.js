// routes/rooms.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getRoomDashboard, updateControls } = require('../controllers/roomsController');

router.get('/:room_id/dashboard', auth, getRoomDashboard);
router.patch('/:room_id/controls', auth, updateControls);

module.exports = router;
