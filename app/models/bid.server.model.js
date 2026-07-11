const db = require("../db.helper");

exports.addBid = (bid, done) => {
  const sql = `INSERT INTO bids (item_id, user_id, amount, timestamp) VALUES (?,?,?,?)`;
  db.run(sql, [bid.item_id, bid.user_id, bid.amount, bid.timestamp], function(err) {
    done(err);
  });
};

exports.getHighestBid = (itemId, done) => {
  const sql = `SELECT * FROM bids WHERE item_id = ? ORDER BY amount DESC LIMIT 1`;
  db.get(sql, [itemId], (err, row) => {
    if (err) return done(err);
    done(null, row);
  });
};

exports.getBidsForItem = (itemId, done) => {
  const sql = `SELECT b.item_id, b.amount, b.timestamp, b.user_id,
                      u.first_name, u.last_name
               FROM bids b JOIN users u ON b.user_id = u.user_id
               WHERE b.item_id = ?
               ORDER BY b.timestamp DESC`;
  db.all(sql, [itemId], (err, rows) => {
    if (err) return done(err);
    done(null, rows);
  });
};