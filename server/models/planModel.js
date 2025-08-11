const pool = require('../db');

const createPlan = async (data) => {
  const { name, description, premium, sum_assured, duration_months, type, status, provider } = data;
  const result = await pool.query(
    `INSERT INTO insurance_plans (name, description, premium, sum_assured, duration_months, type, status, provider)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [name, description, premium, sum_assured, duration_months, type, status, provider]
  );
  return result.rows[0];
};

const getAllPlans = async () => {
  const result = await pool.query(`SELECT * FROM insurance_plans WHERE status = 'active'`);
  return result.rows;
};

module.exports = { createPlan, getAllPlans };
