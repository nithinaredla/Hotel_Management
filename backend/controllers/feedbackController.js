// controllers/feedbackController.js
const pool = require('../db');

async function submitFeedback(req, res) {
    const { reservation_id, comments, rating } = req.body;
    if (!reservation_id || typeof rating === 'undefined') return res.status(400).json({ error: 'reservation_id and rating required' });

    const conn = await pool.getConnection();
    try {
        const sql = 'INSERT INTO feedback (reservation_id, comments, rating, submitted_time) VALUES (?, ?, ?, ?)';
        const [result] = await conn.query(sql, [reservation_id, comments || null, rating, new Date()]);
        const [row] = await conn.query('SELECT feedback_id, reservation_id, comments, rating, submitted_time FROM feedback WHERE feedback_id = ?', [result.insertId]);
        const response = { message: 'feedback submitted', feedback: row[0] };
        res.status(201).json({
            feedback_id: result.insertId,
            status: "submitted",
            message: "Thank you for your feedback!"
        });
        return response;
    } finally {
        conn.release();
    }
}

module.exports = { submitFeedback };
