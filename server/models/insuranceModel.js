const pool = require('../db');

const insertInsuranceTransaction = async (data) => {
  const {
    user_id,
    user_type,
    plan_id,
    policy_number,
    message
  } = data;

  // Fetch plan details
  const planQuery = 'SELECT * FROM insurance_plans WHERE id = $1';
  const planRes = await pool.query(planQuery, [plan_id]);

  if (planRes.rows.length === 0) {
    throw new Error("Invalid plan ID");
  }

  const plan = planRes.rows[0];

  const insertQuery = `
    INSERT INTO insurance_transactions 
    (user_id, plan_id, user_type, insurance_type, provider, policy_number, premium_amount, duration_months, status, message, response_log, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9, $10, NOW(), NOW())
    RETURNING *;
    `;


  const values = [
    user_id,
    plan_id,
    user_type,
    plan.type,
    plan.provider,
    policy_number,
    plan.premium,
    plan.duration_months,
    message,
    JSON.stringify({ status: "initiated" })
  ];

  const result = await pool.query(insertQuery, values);
  return result.rows[0];
};

const getUserInsuranceTransactions = async (user_id) => {
  const result = await pool.query(
    `SELECT * FROM insurance_transactions WHERE user_id = $1 ORDER BY id DESC`,
    [user_id]
  );
  return result.rows;
};

module.exports = {
  insertInsuranceTransaction,
  getUserInsuranceTransactions
};
