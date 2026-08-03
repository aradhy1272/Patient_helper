const pool = require('../config/db');

async function savePatientReport(email, report) {
  await pool.query(
    `INSERT INTO patient_reports (email, report, is_verified)
     VALUES (?, ?, FALSE)`,
    [email, JSON.stringify(report)]
  );

  const result = await pool.query(
    `SELECT pr_id, email, is_verified
     FROM patient_reports
     WHERE email = ?
     ORDER BY pr_id DESC
     LIMIT 1`,
    [email]
  );

  return result.rows[0];
}

module.exports = {
  savePatientReport,
};
