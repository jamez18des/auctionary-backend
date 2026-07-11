const Joi = require("joi");
const User = require("../models/user.server.model");


// Validation schemas

const createUserSchema = Joi.object({
  first_name: Joi.string().required(),
  last_name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(30).pattern(/[0-9]/, 'number').pattern(/[a-z]/, 'lowercase').required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// POST /user

const create_account = (req, res) => {

  const { error } = createUserSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error_message: error.details[0].message
    });
  }

  User.addNewUser(req.body, (err, id) => {
    if (err) {
      if (err.code === "SQLITE_CONSTRAINT") {
        return res.status(400).json({
          error_message: "User already exists"
        });
      }
      return res.sendStatus(500);
    }

    res.status(201).json({ user_id: id });
  });
};

// POST /login
const login = (req, res) => {
  const { error } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ error_message: error.details[0].message });

  const { email, password } = req.body;

  User.authenticateUser(email, password, (err, user_id) => {
    if (err) return res.status(400).json({ error_message: "Invalid credentials" });

    User.getToken(user_id, (err, token) => {
      if (err) return res.sendStatus(500);

      if (token) {
        return res.status(200).json({ user_id, session_token: token });
      }

      User.setToken(user_id, (err, newToken) => {
        if (err) return res.sendStatus(500);
        res.status(200).json({ user_id, session_token: newToken });
      });
    });
  });
};

// POST /logout

const logout = (req, res) => {

  const token = req.header("X-Authorization");
  if (!token) return res.sendStatus(401);

  User.removeToken(token, (err, changes) => {
    if (err) return res.sendStatus(500);
    if (changes === 0) return res.sendStatus(401);
    res.sendStatus(200);
  });
  };

// GET /users/:id
const get_user = (req, res) => {
  const userId = req.params.id;

  User.getUserById(userId, (err, user) => {
    if (err) return res.sendStatus(500);
    if (!user) return res.sendStatus(404);

    User.getUserItems(userId, (err, selling, bidding_on, auctions_ended) => {
      if (err) return res.sendStatus(500);
      res.status(200).json({
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        selling,
        bidding_on,
        auctions_ended
      });
    });
  });
};

module.exports = {
  create_account,
  login,
  logout,
  get_user
};
