// controllers/roomsController.js
const pool = require('../db');

async function getRoomDashboard(req, res) {
    const roomId = req.params.room_id;
    if (!roomId) return res.status(400).json({ error: 'room_id required' });

    // 1) basic room + hotel + active reservation + guest
    const sql = `
    SELECT rm.room_id, rm.room_number,
           h.hotel_id, h.name AS hotel_name, h.logo_url, h.city, h.country,
           r.reservation_id, r.check_in_time, r.check_out_time, CAST(r.is_checked_in AS UNSIGNED) AS is_checked_in, r.number_of_adults, r.number_of_children,
           g.guest_id, g.first_name, g.last_name, g.email, g.phone, g.language
    FROM rooms rm
    LEFT JOIN reservations r ON r.room_id = rm.room_id AND r.is_checked_in = b'1'
    LEFT JOIN guests g ON r.guest_id = g.guest_id
    LEFT JOIN hotels h ON rm.hotel_id = h.hotel_id
    WHERE rm.room_id = ?
    LIMIT 1
  `;
    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query(sql, [roomId]);
        if (!rows.length) return res.status(404).json({ error: 'Room not found' });
        const base = rows[0];

        // helper to fetch latest row for reservation
        const rid = base.reservation_id;

        const [latestService] = rid ? await conn.query(
            `SELECT service_id, service_type, request_time, status FROM room_services WHERE reservation_id=? ORDER BY request_time DESC LIMIT 1`, [rid]
        ) : [[]];

        const [latestControl] = rid ? await conn.query(
            `SELECT control_id, CAST(master_light AS UNSIGNED) as master_light, CAST(reading_light AS UNSIGNED) as reading_light,
              CAST(master_curtain AS UNSIGNED) as master_curtain, CAST(master_window AS UNSIGNED) as master_window, light_mode
       FROM room_controls WHERE reservation_id=? ORDER BY control_id DESC LIMIT 1`, [rid]
        ) : [[]];

        const [latestTemp] = rid ? await conn.query(
            `SELECT temp_id, current_temp, set_temp, updated_time FROM room_temperature WHERE reservation_id=? ORDER BY updated_time DESC LIMIT 1`, [rid]
        ) : [[]];

        const [latestDnd] = rid ? await conn.query(
            `SELECT dnd_id, CAST(is_active AS UNSIGNED) as is_active, updated_time FROM do_not_disturb WHERE reservation_id=? ORDER BY updated_time DESC LIMIT 1`, [rid]
        ) : [[]];

        const [notifications] = rid ? await conn.query(
            `SELECT notification_id, message, type, created_time, CAST(is_read AS UNSIGNED) as is_read FROM notifications WHERE reservation_id=? ORDER BY created_time DESC LIMIT 10`, [rid]
        ) : [[]];

        res.json({
            room_id: base.room_id,
            hotel: {
                hotel_id: base.hotel_id,
                name: base.hotel_name,
                logo_url: base.logo_url,
                established_year: h.established_year,
                address: {
                    street: h.address,
                    city: h.city,
                    country: h.country,
                    postal_code: h.postal_code
                }
            },
            guest: rid ? {
                guest_id: base.guest_id,
                name: `${base.first_name} ${base.last_name}`,
                language: base.language
            } : null,
            reservation: rid ? {
                reservation_id: rid,
                check_in_time: base.check_in_time,
                check_out_time: base.check_out_time,
                is_checked_in: !!base.is_checked_in,
                number_of_adults: base.number_of_adults,
                number_of_children: base.number_of_children
            } : null,
            clean_room: latestService.length ? {
                last_request_time: latestService[0].request_time,
                status: latestService[0].status,
                pending: latestService[0].status !== 'fulfilled'
            } : null,
            weather: { temp_c: 21, condition: 'Partly Cloudy' }, // static/mock
            controls: latestControl.length ? {
                master_light: !!latestControl[0].master_light,
                reading_light: !!latestControl[0].reading_light,
                master_curtain: !!latestControl[0].master_curtain,
                master_window: !!latestControl[0].master_window,
                light_mode: latestControl[0].light_mode,
                temperature: latestTemp.length ? {
                    current_temp: latestTemp[0].current_temp,
                    set_temp: latestTemp[0].set_temp
                } : null
            } : null,
            dnd: latestDnd.length ? {
                is_active: !!latestDnd[0].is_active,
                updated_time: latestDnd[0].updated_time
            } : null,
            contact: { phone_number: '100' },
            notifications: notifications.map(n => ({
                id: n.notification_id,
                message: n.message,
                is_read: !!n.is_read
            }))
        });
        ;
    } finally {
        conn.release();
    }
}

async function updateControls(req, res) {
    // updates insert a new control row tied to active reservation for the room
    const roomId = req.params.room_id;
    const { master_light, reading_light, master_curtain, master_window, light_mode } = req.body;
    const conn = await pool.getConnection();
    try {
        // find active reservation
        const [rrows] = await conn.query(
  `INSERT INTO room_controls (reservation_id, master_light, reading_light, master_curtain, master_window, light_mode)
   VALUES (?, ?, ?, ?, ?, ?)
   ON DUPLICATE KEY UPDATE 
   master_light=VALUES(master_light), reading_light=VALUES(reading_light),
   master_curtain=VALUES(master_curtain), master_window=VALUES(master_window), light_mode=VALUES(light_mode)`,
  [reservation_id, master_light ? 1 : 0, reading_light ? 1 : 0, master_curtain ? 1 : 0, master_window ? 1 : 0, light_mode]
);
        if (!rrows.length) return res.status(404).json({ error: 'No active reservation for this room' });
        const reservation_id = rrows[0].reservation_id;

        const sql = `INSERT INTO room_controls (reservation_id, master_light, reading_light, master_curtain, master_window, light_mode) VALUES (?, ?, ?, ?, ?, ?)`;
        await conn.query(sql, [reservation_id,
            master_light ? 1 : 0,
            reading_light ? 1 : 0,
            master_curtain ? 1 : 0,
            master_window ? 1 : 0,
            light_mode || null
        ]);

        const [latest] = await conn.query('SELECT control_id, CAST(master_light AS UNSIGNED) as master_light, CAST(reading_light AS UNSIGNED) as reading_light, light_mode FROM room_controls WHERE reservation_id=? ORDER BY control_id DESC LIMIT 1', [reservation_id]);

        res.json({
  room_id: parseInt(roomId),
  controls: { master_light, reading_light, master_curtain, master_window, light_mode },
  updated_time: new Date().toISOString()
});
    } finally {
        conn.release();
    }
}

module.exports = { getRoomDashboard, updateControls };
