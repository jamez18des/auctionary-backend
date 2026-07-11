const db = require("../db.helper");

exports.search = (req, res) => {
  const { q, limit = 10, offset = 0, status } = req.query;
  const token = req.header("X-Authorization");
  const now = Date.now();

  if (status) {
    if (!["OPEN", "BID", "ARCHIVE"].includes(status)) return res.sendStatus(400);
    if (!token) return res.sendStatus(400);
  }

  let conditions = [];
  let params = [];

  if (q) {
    conditions.push(`(i.name LIKE ? OR i.description LIKE ?)`);
    params.push(`%${q}%`, `%${q}%`);
  }

  const runQuery = (user_id) => {
    if (status === "OPEN") {
      conditions.push(`i.creator_id = ? AND i.end_date > ?`);
      params.push(user_id, now);
    } else if (status === "BID") {
      conditions.push(`i.end_date > ? AND i.item_id IN (SELECT item_id FROM bids WHERE user_id = ?)`);
      params.push(now, user_id);
    } else if (status === "ARCHIVE") {
      conditions.push(`i.creator_id = ? AND i.end_date <= ?`);
      params.push(user_id, now);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `SELECT i.item_id, i.name, i.description, i.end_date, i.creator_id,
                        u.first_name, u.last_name
                 FROM items i JOIN users u ON i.creator_id = u.user_id
                 ${where}
                 LIMIT ? OFFSET ?`;

    db.all(sql, [...params, parseInt(limit), parseInt(offset)], (err, rows) => {
      if (err) return res.sendStatus(500);
      res.status(200).json(rows);
    });
  };

  if (status) {
    const sql = "SELECT user_id FROM users WHERE session_token = ?";
    db.get(sql, [token], (err, row) => {
      if (err || !row) return res.sendStatus(401);
      runQuery(row.user_id);
    });
  } else {
    runQuery(null);
  }
};