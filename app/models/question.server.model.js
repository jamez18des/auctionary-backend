const db = require("../db.helper");

exports.addQuestion = (item_id, user_id, question, done) => {
  db.run(`INSERT INTO questions (item_id, asked_by, question) VALUES (?,?,?)`,
    [item_id, user_id, question], function(err) {
      done(err, this.lastID);
    });
};

exports.getQuestionsForItem = (item_id, done) => {
  const sql = `SELECT question_id, question AS question_text, answer AS answer_text
               FROM questions WHERE item_id = ? ORDER BY question_id DESC`;
  db.all(sql, [item_id], (err, rows) => done(err, rows));
};

exports.getQuestionById = (id, done) => {
  db.get(`SELECT * FROM questions WHERE question_id = ?`, [id], (err, row) => done(err, row));
};

exports.answerQuestion = (id, answer, done) => {
  db.run(`UPDATE questions SET answer = ? WHERE question_id = ?`, [answer, id], function(err) {
    done(err);
  });
};