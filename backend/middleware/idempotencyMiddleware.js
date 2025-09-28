// middleware/idempotencyMiddleware.js
const pool = require('../db');

async function checkIdempotency(req, res, next) {
  const key = req.headers['idempotency-key'];
  if (!key) return next();

  const [rows] = await pool.query('SELECT response_body FROM idempotency WHERE idempotency_key = ?', [key]);
  if (rows.length) {
    // Send cached response
    return res.status(200).json(rows[0].response_body);
  }
  // attach key for controllers
  req.idempotencyKey = key;
  next();
}

async function saveIdempotencyResponse(key, method, route, responseBody) {
  if (!key) return;
  const sql = 'INSERT INTO idempotency (idempotency_key, method, route, response_body) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE response_body = VALUES(response_body)';
  await pool.query(sql, [key, method, route, JSON.stringify(responseBody)]);
}

module.exports = { checkIdempotency, saveIdempotencyResponse };
