const pool = require("../config/db");

const createDoctor = async (req, res) => {
  try {
    const email = req.user.email;   // email from JWT

    const {
      name,
      dob,
      gender,
      contact_no,
      registration_no,
      qualification
    } = req.body;

    await pool.query(
      `INSERT INTO doctor_details
      (email, name, dob, gender, contact_no, registration_no, qualification)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        email,
        name,
        dob,
        gender,
        contact_no,
        registration_no,
        qualification
      ]
    );

    const result = await pool.query(
      "SELECT id, email, name, dob, gender, contact_no, registration_no, qualification FROM doctor_details WHERE email = ?",
      [email]
    );

    res.json({
      message: "Doctor created successfully",
      doctor: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const getAllReports = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pr.pr_id, pr.email, pr.report, pr.is_verified, pr.created_at, pd.name AS patient_name
       FROM patient_reports pr
       LEFT JOIN patient_details pd ON pr.email = pd.email
       ORDER BY pr.pr_id DESC`
    );

    res.json({ reports: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyReport = async (req, res) => {
  try {
    const reportId = Number(req.params.id);
    const { is_verified } = req.body;

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({ message: "Invalid report ID" });
    }

    const verifiedValue = is_verified ? 1 : 0;

    await pool.query(
      "UPDATE patient_reports SET is_verified = ? WHERE pr_id = ?",
      [verifiedValue, reportId]
    );

    res.json({
      message: `Report #${reportId} verification status updated to ${verifiedValue === 1 ? 'verified' : 'unverified'}`,
      pr_id: reportId,
      is_verified: verifiedValue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createDoctor, getAllReports, verifyReport };

