const pool = require('../config/db');

const logAction = async ({ org_id, task_id, user_id, action, changes }) => {
  try {
    await pool.query(
      `INSERT INTO audit_log (org_id, task_id, user_id, action, changes)
       VALUES ($1, $2, $3, $4, $5)`,
      [org_id, task_id, user_id, action, JSON.stringify(changes)]
    );
  } catch (err) {
    // Audit failure should never crash the main request
    // Log it silently — the task action already succeeded
    console.error('Audit log error:', err.message);
  }
};

module.exports = { logAction };