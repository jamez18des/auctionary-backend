const Joi = require("joi");
const Items = require("../models/item.server.model");
const Bids = require("../models/bid.server.model");

const bidSchema = Joi.object({
  amount: Joi.number().min(1).required()
});

exports.placeBid = (req, res) => {
  const { error } = bidSchema.validate(req.body);
  if (error) return res.status(400).json({ error_message: error.details[0].message });

  const itemId = req.params.id;

  Items.getItemById(itemId, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);
    if (item.creator_id === Number(req.user_id)) return res.sendStatus(403);
    Bids.getHighestBid(itemId, (err, highest) => {
      if (err) return res.sendStatus(500);

      if (highest && req.body.amount <= highest.amount) {
        return res.status(400).json({ error_message: "Bid must be higher than current highest bid" });
      }
      if (!highest && req.body.amount <= item.starting_bid) {
        return res.status(400).json({ error_message: "Bid must be at least the starting bid" });
      }

      Bids.addBid({ item_id: itemId, user_id: req.user_id, amount: req.body.amount, timestamp: Date.now() }, (err) => {
        if (err) return res.sendStatus(500);
        res.sendStatus(201);
      });
    });
  });
};

exports.getBids = (req, res) => {
  const itemId = req.params.id;

  Items.getItemById(itemId, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);

    Bids.getBidsForItem(itemId, (err, bids) => {
      if (err) return res.sendStatus(500);
      res.status(200).json(bids);
    });
  });
};