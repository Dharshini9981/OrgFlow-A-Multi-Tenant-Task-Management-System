const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  // JWT is sent in the header as: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // grab just the token part

  if (!token)
    return res.status(401).json({ error: 'Access denied. No token provided.' });

  try {
    // jwt.verify both checks the signature AND checks expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach decoded user info to req — now any route after this can use req.user
    // decoded contains: { id, org_id, role } — we put these in the token back in Step 3
    req.user = decoded;

    next(); // all good — move on to the actual route
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
};

module.exports = auth;