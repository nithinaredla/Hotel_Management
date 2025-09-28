// controllers/reservationsController.js
const pool = require('../db');

async function checkout(req, res) {
    const id = req.params.id;
    const { checked_by, time } = req.body;
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query(
            'UPDATE reservations SET is_checked_in = b\'0\' WHERE reservation_id = ?',
            [id]
        );
        await conn.commit();
        res.json({
            reservation_id: parseInt(id),
            is_checked_in: false,
            checked_out_at: time || new Date().toISOString(),
            message: "Checkout successful"
        });
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}


async function toggleDnd(req, res) {
    const id = req.params.id;
    const { is_active } = req.body;
    if (typeof is_active === 'undefined') return res.status(400).json({ error: 'is_active required' });

    const conn = await pool.getConnection();
    try {
        // insert new dnd row (schema allows multiple)
        await conn.query('INSERT INTO do_not_disturb (reservation_id, is_active, updated_time) VALUES (?, ?, ?)', [id, is_active ? 1 : 0, new Date()]);
        const [rows] = await conn.query('SELECT dnd_id, CAST(is_active AS UNSIGNED) as is_active, updated_time FROM do_not_disturb WHERE reservation_id=? ORDER BY updated_time DESC LIMIT 1', [id]);
        res.json({
            reservation_id: parseInt(id),
            is_active: !!is_active,
            updated_time: new Date().toISOString()
        });

    } finally {
        conn.release();
    }
}

async function listCleanServices(req, res) {
    const id = req.params.id;
    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query('SELECT service_id, service_type, request_time, status FROM room_services WHERE reservation_id=? AND service_type LIKE ? ORDER BY request_time DESC', [id, 'clean%']);
        res.json(rows.map(r => ({
            service_id: r.service_id,
            reservation_id: r.reservation_id,
            service_type: r.service_type,
            request_time: r.request_time,
            status: r.status
        })));
        ;
    } finally {
        conn.release();
    }
}

module.exports = { checkout, toggleDnd, listCleanServices };
