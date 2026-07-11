const db = require("../db.helper");

exports.createItem = (item, done) => {
  const sql = `INSERT INTO items (name, description, starting_bid, start_date, end_date, creator_id)
               VALUES (?,?,?,?,?,?)`;
  db.run(sql, [item.name, item.description, item.starting_bid, item.start_date, item.end_date, item.creator_id], function(err) {
    if (err) return done(err);
    done(null, this.lastID);
  });
};

exports.getItemById = (id, done) => {
  const sql = `SELECT i.*, u.first_name, u.last_name,
               b.amount AS current_bid_amount,
               b.user_id AS bid_user_id,
               bu.first_name AS bid_first_name,
               bu.last_name AS bid_last_name
               FROM items i
               JOIN users u ON i.creator_id = u.user_id
               LEFT JOIN (
                 SELECT item_id, user_id, MAX(amount) AS amount
                 FROM bids GROUP BY item_id
               ) b ON b.item_id = i.item_id
               LEFT JOIN users bu ON b.user_id = bu.user_id
               WHERE i.item_id = ?`;
  db.get(sql, [id], (err, row) => {
    if (err) return done(err);
    if (!row) return done(null, null);
    const item = {
      ...row,
      current_bid: row.current_bid_amount ?? row.starting_bid,
      current_bid_holder: row.bid_user_id ? {
        user_id: row.bid_user_id,
        first_name: row.bid_first_name,
        last_name: row.bid_last_name
      } : null
    };
    delete item.current_bid_amount;
    delete item.bid_user_id;
    delete item.bid_first_name;
    delete item.bid_last_name;
    done(null, item);
  });
};

exports.updateItem = (id, data, done) => {
  const sql = `UPDATE items SET name=?, description=?, starting_bid=? WHERE item_id=?`;
  db.run(sql, [data.name, data.description, data.starting_bid, id], function(err) {
    if (err) return done(err);
    done(null);
  });
};

exports.deleteItem = (id, done) => {
  db.run("DELETE FROM items WHERE item_id = ?", [id], function(err) {
    done(err);
  });
};