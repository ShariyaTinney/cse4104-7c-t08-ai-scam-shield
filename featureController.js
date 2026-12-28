const db = require("../config/db");

// Create Scan
exports.createScan = async (req, res, next) => {
  try {
    const { input_text } = req.body;

    if (!input_text) {
      return res.status(400).json({
        success: false,
        message: "input_text is required"
      });
    }

    const result = await db.query(
      `INSERT INTO scans (user_id, input_text, result, risk_level, confidence)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, input_text, "Pending", "Pending", null]
    );

    res.status(201).json({
      success: true,
      message: "Scan saved successfully",
      scan: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// Dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const scans = await db.query(
      "SELECT COUNT(*)::int AS total_scans FROM scans WHERE user_id = $1",
      [req.user.id]
    );

    const reports = await db.query(
      "SELECT COUNT(*)::int AS total_reports FROM scam_reports WHERE user_id = $1",
      [req.user.id]
    );

    res.json({
      success: true,
      total_scans: scans.rows[0].total_scans,
      total_reports: reports.rows[0].total_reports
    });
  } catch (err) {
    next(err);
  }
};

// Create Scam Report
exports.createReport = async (req, res, next) => {
  try {
    const { title, description, scam_type, message } = req.body;

    const reportTitle = title || scam_type;
    const reportDescription = description || message;

    if (!reportTitle || !reportDescription || !scam_type) {
      return res.status(400).json({
        success: false,
        message: "title, description and scam_type are required"
      });
    }

    const result = await db.query(
      `INSERT INTO scam_reports
       (user_id, title, description, scam_type, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, reportTitle, reportDescription, scam_type, "Pending"]
    );

    res.status(201).json({
      success: true,
      message: "Scam report submitted successfully",
      report: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// Get Library Guides
exports.getGuides = async (_req, res, next) => {
  try {
    const result = await db.query(
      "SELECT id, title, description, content, category, language FROM library_guides ORDER BY id"
    );

    res.json({
      success: true,
      guides: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// Get Training Scenarios
exports.getScenarios = async (_req, res, next) => {
  try {
    const result = await db.query(
      "SELECT id, title, description, category, difficulty, content FROM scenarios WHERE is_active = TRUE ORDER BY id"
    );

    res.json({
      success: true,
      scenarios: result.rows
    });
  } catch (err) {
    next(err);
  }
};