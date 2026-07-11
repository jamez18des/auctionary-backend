const questions = require("../controllers/question.server.controllers");
const auth = require("../lib/authentication");

module.exports = function (app) {
  app.route("/item/:id/question")
    .get(questions.getQuestions)
    .post(auth.isAuthenticated, questions.askQuestion);

  app.route("/question/:id")
    .post(auth.isAuthenticated, questions.answerQuestion);
};