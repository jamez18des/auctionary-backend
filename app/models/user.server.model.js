const db = require("../db.helper");
const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid"); // for generating random tokens


//  Helper: Hashing

function getHash(password, salt) {
  // Combine password + salt and hash with SHA256
  return crypto.createHash("sha256").update(password + salt).digest("hex");
}


//  Add New User  (POST /user)
function getUserById(id, done) {
  const sql = "SELECT user_id, first_name, last_name, email FROM users WHERE user_id = ?";
  db.get(sql, [id], (err, row) => {
    if (err) return done(err);
    done(null, row);
  });
}

function getUserItems(userId, done) {
  const now = Date.now();

  // Items they created that haven't ended yet
  const sellingSql = `
    SELECT i.item_id, i.name, i.description, i.end_date, i.creator_id,
           u.first_name, u.last_name
    FROM items i JOIN users u ON i.creator_id = u.user_id
    WHERE i.creator_id = ? AND i.end_date > ?`;

  // Items they've bid on
  const biddingSql = `
    SELECT DISTINCT i.item_id, i.name, i.description, i.end_date, i.creator_id,
           u.first_name, u.last_name
    FROM bids b JOIN items i ON b.item_id = i.item_id
    JOIN users u ON i.creator_id = u.user_id
    WHERE b.user_id = ? AND i.end_date > ?`;

  // Items they created that have ended
  const endedSql = `
    SELECT i.item_id, i.name, i.description, i.end_date, i.creator_id,
           u.first_name, u.last_name
    FROM items i JOIN users u ON i.creator_id = u.user_id
    WHERE i.creator_id = ? AND i.end_date <= ?`;

  db.all(sellingSql, [userId, now], (err, selling) => {
    if (err) return done(err);
    db.all(biddingSql, [userId, now], (err, bidding_on) => {
      if (err) return done(err);
      db.all(endedSql, [userId, now], (err, auctions_ended) => {
        if (err) return done(err);
        done(null, selling, bidding_on, auctions_ended);
      });
    });
  });
}

module.exports = {
  addNewUser,
  authenticateUser,
  getToken,
  setToken,
  removeToken,
  getIDFromToken,
  getUserById,
  getUserItems
};
function addNewUser(user, done) {
  const salt = crypto.randomBytes(16).toString("hex"); // random salt
  const hash = getHash(user.password, salt);

  const sql = `INSERT INTO users (first_name, last_name, email, password, salt)
               VALUES (?, ?, ?, ?, ?)`;

  const params = [
    user.first_name,
    user.last_name,
    user.email,
    hash,
    salt
  ];

  db.run(sql, params, function (err) {
    if (err) return done(err);
    done(null, this.lastID); // returns new user_id
  });
}

// Authenticate User (POST /login)

function authenticateUser(email, password, done) {
  const sql = "SELECT * FROM users WHERE email = ?";
  db.get(sql, [email], (err, user) => {
    if (err) return done(err);
    if (!user) return done(new Error("User not found"));

    const hash = getHash(password, user.salt);
    if (hash !== user.password) {
      return done(new Error("Invalid password"));
    }
    done(null, user.user_id);
  });
}



//  Token Handling
// Get existing token (if user already logged in)
function getToken(id, done) {
  const sql = "SELECT session_token FROM users WHERE user_id = ?";
  db.get(sql, [id], (err, row) => {
    if (err) return done(err);
    done(null, row ? row.session_token : null);
  });
}

// Create and store a new token for a user
function setToken(id, done) {
  const token = uuidv4(); // random unique string
  const sql = "UPDATE users SET session_token = ? WHERE user_id = ?";
  db.run(sql, [token, id], (err) => {
    if (err) return done(err);
    done(null, token);
  });
}

// Remove token from DB (logout)
function removeToken(token, done) {
  const sql = "UPDATE users SET session_token = NULL WHERE session_token = ?";
  db.run(sql, [token], (err) => done(err));
}

// Get user ID from token (for middleware)
function getIDFromToken(token, done) {
  const sql = "SELECT user_id FROM users WHERE session_token = ?";
  db.get(sql, [token], (err, row) => {
    if (err) return done(err);
    if (!row) return done(new Error("Invalid token"));
    done(null, row.user_id);
  });
}

