const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper — generate a signed JWT for a user
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, org_id: user.org_id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// POST /api/auth/register
// Creates a brand new organisation + the first admin user in one go
const register = async (req, res) => {
  const { orgName, name, email, password } = req.body;

  if (!orgName || !name || !email || !password)
    return res.status(400).json({ error: 'All fields are required' });

  try {
    // Step 1 — create the organisation first (we need its ID for the user)
    const orgResult = await pool.query(
      'INSERT INTO organisations (name) VALUES ($1) RETURNING *',
      [orgName]
    );
    const org = orgResult.rows[0];

    // Step 2 — hash the password (never store plain text)
    const password_hash = await bcrypt.hash(password, 10);

    // Step 3 — create the admin user, linked to the new org
    const userResult = await pool.query(
      `INSERT INTO users (org_id, name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin') RETURNING *`,
      [org.id, name, email, password_hash]
    );
    const user = userResult.rows[0];

    // Step 4 — issue a JWT so they're logged in immediately after registering
    const token = generateToken(user);

    res.status(201).json({ token, user: { id: user.id, name: user.name, role: user.role, org_id: user.org_id } });
  } catch (err) {
    if (err.code === '23505') // Postgres unique violation
      return res.status(409).json({ error: 'Email already exists in this organisation' });
    res.status(500).json({ error: err.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  try {
    // Find the user by email
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user)
      return res.status(401).json({ error: 'Invalid credentials' });

    // bcrypt.compare scrambles the input password and checks it against the stored hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken(user);

    res.json({ token, user: { id: user.id, name: user.name, role: user.role, org_id: user.org_id } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { register, login };