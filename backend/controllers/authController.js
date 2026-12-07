const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

function makeToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: "Full name, email and password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }
    const existing = await db.query("SELECT id FROM users WHERE email = $1", [email.toLowerCase()]);
    if (existing.rowCount) return res.status(409).json({ success: false, message: "Email already registered" });

    const password_hash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'User')
       RETURNING id, full_name, email, role, created_at`,
      [full_name.trim(), email.toLowerCase().trim(), password_hash]
    );
    const user = result.rows[0];
    res.status(201).json({ success: true, message: "Registration successful", token: makeToken(user), user });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required" });
    const result = await db.query(
      "SELECT id, full_name, email, password_hash, role FROM users WHERE email = $1",
      [email.toLowerCase().trim()]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = makeToken(user);
    delete user.password_hash;
    res.json({ success: true, message: "Login successful", token, user });
  } catch (err) { next(err); }
};

exports.logout = (_req, res) => {
  // JWT is stateless. The client must discard its token on logout.
  res.json({ success: true, message: "Logout successful. Remove the token from the client." });
};
