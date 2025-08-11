const pool = require('../db');

const createUser = async (name, email, hashedPassword, mobile, dob, gender, state, city, role, status, parent_id, aadhaar_number, pan_number, shop_name, address, pincode) => {
  const result = await pool.query(
    'INSERT INTO users (name, email, password, mobile, dob, gender, state, city, role, status, parent_id, aadhaar_number, pan_number, shop_name, address, pincode) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *',
    [name, email, hashedPassword, mobile, dob, gender, state, city, role, status, parent_id, aadhaar_number, pan_number, shop_name, address, pincode]
  );
  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
};

const findUserById = async (id) => {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0];
};

const updatePassword = async (id, hashedPassword) => {
  await pool.query('UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [hashedPassword, id]);
};

const setResetToken = async (email, token, expiry) => {
  await pool.query('UPDATE users SET reset_token = $1, reset_token_expiry = $2 WHERE email = $3', [token, expiry, email]);
};

const findUserByResetToken = async (token) => {
  const result = await pool.query('SELECT * FROM users WHERE reset_token = $1 AND reset_token_expiry > NOW()', [token]);
  return result.rows[0];
};

const updateUserProfile = async (id, data) => {
  const { name, mobile, dob, gender, state, city } = data;
  const result = await pool.query(
    `UPDATE users SET
      name = $1,
      mobile = $2,
      dob = $3,
      gender = $4,
      state = $5,
      city = $6,
      updated_at = CURRENT_TIMESTAMP
     WHERE id = $7 RETURNING *`,
    [name, mobile, dob, gender, state, city, id]
  );
  return result.rows[0];
};

module.exports = { createUser, findUserByEmail, findUserById, updatePassword, setResetToken, findUserByResetToken, updateUserProfile };
