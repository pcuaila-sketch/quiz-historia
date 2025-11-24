import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./quiz.db');

// Initialize database tables
export async function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS topics (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
      });

      db.run(`
        CREATE TABLE IF NOT EXISTS questions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          topic_id INTEGER NOT NULL,
          question_text TEXT NOT NULL,
          option_a TEXT NOT NULL,
          option_b TEXT NOT NULL,
          option_c TEXT NOT NULL,
          option_d TEXT NOT NULL,
          correct_answer TEXT NOT NULL,
          FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) reject(err);
        else {
          console.log('✅ Database initialized');
          resolve();
        }
      });
    });
  });
}

// Topic operations
export async function createTopic(title) {
  return new Promise((resolve, reject) => {
    db.run('INSERT INTO topics (title) VALUES (?)', [title], function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
}

export async function getAllTopics() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM topics ORDER BY created_at DESC', (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export async function getTopic(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM topics WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export async function deleteTopic(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM topics WHERE id = ?', [id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

// Question operations
export async function createQuestion(topicId, questionData) {
  const { question_text, option_a, option_b, option_c, option_d, correct_answer } = questionData;
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO questions (topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [topicId, question_text, option_a, option_b, option_c, option_d, correct_answer],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export async function getQuestionsByTopic(topicId) {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM questions WHERE topic_id = ?', [topicId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export async function updateQuestion(id, questionData) {
  const { question_text, option_a, option_b, option_c, option_d, correct_answer } = questionData;
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE questions 
       SET question_text = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_answer = ?
       WHERE id = ?`,
      [question_text, option_a, option_b, option_c, option_d, correct_answer, id],
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export async function deleteQuestion(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM questions WHERE id = ?', [id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

export { db };
