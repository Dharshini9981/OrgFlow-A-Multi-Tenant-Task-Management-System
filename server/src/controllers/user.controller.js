const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/users
// List all users in the org — admin only
const getUsers = async (req, res) => {
  const { org_id } = req.user;

  try {
    const result = await pool.query(
      // Never return password_hash to the client — always select explicit columns
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE org_id = $1
       ORDER BY created_at ASC`,
      [org_id]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/users/:id/role
// Promote or demote a user — admin only
const updateUserRole = async (req, res) => {
  const { org_id, id: requesting_user_id } = req.user;
  const { id: target_user_id } = req.params;
  const { role } = req.body;

  // Validate the role value before touching the DB
  if (!['admin', 'member'].includes(role))
    return res.status(400).json({ error: 'Role must be admin or member' });

  // Prevent admin from demoting themselves — org needs at least one admin
  if (target_user_id === requesting_user_id)
    return res.status(400).json({ error: 'You cannot change your own role' });

  try {
    // Confirm the target user actually belongs to this org
    // This is tenant isolation — you can't promote users from other orgs
    const existing = await pool.query(
      'SELECT * FROM users WHERE id = $1 AND org_id = $2',
      [target_user_id, org_id]
    );

    if (existing.rows.length === 0)
      return res.status(404).json({ error: 'User not found in your organisation' });

    const result = await pool.query(
      `UPDATE users SET role = $1 WHERE id = $2 AND org_id = $3 RETURNING id, name, email, role`,
      [role, target_user_id, org_id]
    );

    res.json({ message: `User role updated to ${role}`, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/users/invite
// Admin creates a new member account directly (no self-signup)
const inviteUser = async (req, res) => {
  const { org_id } = req.user;
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password are required' });

  try {
    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (org_id, name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, 'member') RETURNING id, name, email, role`,
      [org_id, name, email, password_hash]
    );

    res.status(201).json({ message: 'Member invited successfully', user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505')
      return res.status(409).json({ error: 'Email already exists in this organisation' });
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getUsers, updateUserRole, inviteUser };