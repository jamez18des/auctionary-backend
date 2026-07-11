const search = require("../controllers/search.server.controller");

module.exports = function (app) {
  app.route("/search").get(search.search);
};