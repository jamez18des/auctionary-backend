const bids = require("../controllers/bid.server.controller");
const auth = require("../lib/authentication");

module.exports = function (app) {
  app.route("/item/:id/bid")
    .get(bids.getBids)
    .post(auth.isAuthenticated, bids.placeBid);
};