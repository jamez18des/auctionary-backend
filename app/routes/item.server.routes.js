const items = require("../controllers/item.server.controller");
const auth = require("../lib/authentication");

module.exports = function (app) {
  app.route("/item")
    .post(auth.isAuthenticated, items.createItem);

  app.route("/item/:id")
    .get(items.getItemById)
    .patch(auth.isAuthenticated, items.updateItem)
    .delete(auth.isAuthenticated, items.deleteItem);
};