const Joi = require("joi");
const Items = require("../models/item.server.model");

const createItemSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  starting_bid: Joi.number().min(0).required(),
  start_date: Joi.number().optional(),
  end_date: Joi.number().required()
});

exports.createItem = (req, res) => {
  const { error } = createItemSchema.validate(req.body);
  if (error) return res.status(400).json({ error_message: error.details[0].message });

  if (req.body.end_date <= Date.now()) {
    return res.status(400).json({ error_message: "end_date must be in the future" });
  }
  if (req.body.start_date && req.body.start_date >= req.body.end_date) {
    return res.status(400).json({ error_message: "start_date must be before end_date" });
  }

  const item = {
    name: req.body.name,
    description: req.body.description,
    starting_bid: req.body.starting_bid,
    start_date: req.body.start_date ?? Date.now(),
    end_date: req.body.end_date,
    creator_id: req.user_id
  };

  Items.createItem(item, (err, itemId) => {
    if (err) return res.sendStatus(500);
    res.status(201).json({ item_id: itemId });
  });
};

exports.getItemById = (req, res) => {
  Items.getItemById(req.params.id, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);
    res.status(200).json(item);
  });
};

exports.updateItem = (req, res) => {
  Items.getItemById(req.params.id, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);
    if (item.creator_id !== Number(req.user_id)) return res.sendStatus(403);

    Items.updateItem(req.params.id, req.body, (err) => {
      if (err) return res.sendStatus(500);
      res.sendStatus(200);
    });
  });
};

exports.deleteItem = (req, res) => {
  Items.getItemById(req.params.id, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);
    if (item.creator_id !== Number(req.user_id)) return res.sendStatus(403);

    Items.deleteItem(req.params.id, (err) => {
      if (err) return res.sendStatus(500);
      res.sendStatus(200);
    });
  });
};