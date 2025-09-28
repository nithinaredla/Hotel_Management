// controllers/servicesController.js
const pool = require('../db');

async function createCleanRoom(req, res) {
  const { reservation_id, notes } = req.body;
  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.query(
      `SELECT service_id FROM room_services 
       WHERE reservation_id=? AND service_type='clean room' 
       AND status='requested' AND DATE(request_time)=CURDATE()`,
      [reservation_id]
    );
    if (existing.length) {
      return res.status(200).json({
        service_id: existing[0].service_id,
        status: "requested",
        message: "Duplicate clean room request ignored"
      });
    }

    const [result] = await conn.query(
      'INSERT INTO room_services (reservation_id, service_type, request_time, status) VALUES (?, ?, ?, ?)',
      [reservation_id, 'clean room', new Date(), 'requested']
    );

    res.status(201).json({
      service_id: result.insertId,
      status: "requested",
      message: "Clean room request submitted"
    });
  } finally {
    conn.release();
  }
}


module.exports = { createCleanRoom };
