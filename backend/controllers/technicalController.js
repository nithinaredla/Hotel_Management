// controllers/technicalController.js
const pool = require('../db');

async function reportIssue(req, res) {
    const { reservation_id, description } = req.body;
    if (!reservation_id || !description) return res.status(400).json({ error: 'reservation_id and description required' });

    const conn = await pool.getConnection();
    try {
        const sql = 'INSERT INTO technical_issues (reservation_id, description, reported_time, status) VALUES (?, ?, ?, ?)';
        const [result] = await conn.query(sql, [reservation_id, description, new Date(), 'open']);
        const [issueRow] = await conn.query('SELECT issue_id, description, reported_time, status FROM technical_issues WHERE issue_id = ?', [result.insertId]);
        res.status(201).json({
            issue_id: result.insertId,
            status: "open",
            message: "Technical issue reported successfully"
        });
    } finally {
        conn.release();
    }
}

module.exports = { reportIssue };
