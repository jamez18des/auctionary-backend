const db = require("../db.helper");
const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid"); // for generating random tokens


//  Helper: Hashing

function getHash(password, salt) {
  // Combine password + salt and hash with SHA256
  return crypto.createHash("sha256").update(password + salt).digest("hex");
}


//  Add New User  (POST /user)
const users = []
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
function setToken(user_id , done ) {
  const  token = uuidv4 (); 
  const sql = "UPDATE users SET session_token = ? WHERE user_id = ? ";
  db.run (sql , [token , user_id], function (err) {
    if (err) return done (err);
    done (null ,token);
  })
}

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

//  Export all functions


module.exports = {
  addNewUser,
  authenticateUser,
  getToken,
  setToken,
  removeToken,
  getIDFromToken
};
