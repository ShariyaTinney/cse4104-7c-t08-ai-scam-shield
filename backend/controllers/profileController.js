const db = require("../config/db");

exports.getProfile = async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT id, full_name, email, role, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rowCount) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user: result.rows[0] });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { full_name } = req.body;
    if (!full_name || !full_name.trim()) {
      return res.status(400).json({ success: false, message: "Full name is required" });
    }
    const result = await db.query(
      "UPDATE users SET full_name = $1, updated_at = NOW() WHERE id = $2 RETURNING id, full_name, email, role, created_at",
      [full_name.trim(), req.user.id]
    );
    res.json({ success: true, message: "Profile updated", user: result.rows[0] });
  } catch (err) { next(err); }
};
