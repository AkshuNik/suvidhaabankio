// server/models/beneficiaryModel.js
const pool = require('../db');

// Insert new beneficiary
const insertBeneficiary = async ({ user_id, name, mobile, account_number, ifsc, bank_name }) => {
  const result = await pool.query(
    `INSERT INTO dmt_beneficiaries 
     (user_id, name, mobile, account_number, ifsc, bank_name, verified, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING *`,
    [user_id, name, mobile, account_number, ifsc, bank_name, false]
  );
  return result.rows[0];
};

// Get beneficiaries by user
const getBeneficiariesByUser = async (user_id) => {
  const result = await pool.query(
    `SELECT * FROM dmt_beneficiaries WHERE user_id = $1 ORDER BY created_at DESC`,
    [user_id]
  );
  return result.rows;
};

// Mark beneficiary as verified
const markBeneficiaryVerified = async (id) => {
  const result = await pool.query(
    `UPDATE dmt_beneficiaries SET verified = true WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};

module.exports = {
  insertBeneficiary,
  getBeneficiariesByUser,
  markBeneficiaryVerified,
};
