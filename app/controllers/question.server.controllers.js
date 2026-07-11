const Joi = require("joi");
const Questions = require("../models/question.server.model");
const Items = require("../models/item.server.model");

const questionSchema = Joi.object({ question_text: Joi.string().required() });
const answerSchema = Joi.object({ answer_text: Joi.string().required() });

exports.askQuestion = (req, res) => {
  const { error } = questionSchema.validate(req.body);
  if (error) return res.status(400).json({ error_message: error.details[0].message });

  Items.getItemById(req.params.id, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);
    if (item.creator_id === Number(req.user_id)) return res.sendStatus(403);

    Questions.addQuestion(req.params.id, req.user_id, req.body.question_text, (err, id) => {
      if (err) return res.sendStatus(500);
      res.sendStatus(200);
    });
  });
};

exports.getQuestions = (req, res) => {
  Items.getItemById(req.params.id, (err, item) => {
    if (err) return res.sendStatus(500);
    if (!item) return res.sendStatus(404);

    Questions.getQuestionsForItem(req.params.id, (err, questions) => {
      if (err) return res.sendStatus(500);
      res.status(200).json(questions);
    });
  });
};

exports.answerQuestion = (req, res) => {
  const { error } = answerSchema.validate(req.body);
  if (error) return res.status(400).json({ error_message: error.details[0].message });

  Questions.getQuestionById(req.params.id, (err, question) => {
    if (err) return res.sendStatus(500);
    if (!question) return res.sendStatus(404);

    Items.getItemById(question.item_id, (err, item) => {
      if (err) return res.sendStatus(500);
      if (item.creator_id !== Number(req.user_id)) return res.sendStatus(403);

      Questions.answerQuestion(req.params.id, req.body.answer_text, (err) => {
        if (err) return res.sendStatus(500);
        res.sendStatus(200);
      });
    });
  });
};