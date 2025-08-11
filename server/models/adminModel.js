const pool = require('../db');

const createAdmin = async (username, email, hashedPassword) => {
  const result = await pool.query(
    'INSERT INTO admin (username, email, password) VALUES ($1, $2, $3) RETURNING *',
    [username, email, hashedPassword]
  );
  return result.rows[0];
};

const findAdminByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM admin WHERE email = $1', [email]);
  return result.rows[0];
};

const findAdminById = async (id) => {
  const result = await pool.query('SELECT * FROM admin WHERE id = $1', [id]);
  return result.rows[0];
};

const AdminupdatePassword = async (id, hashedPassword) => {
  await pool.query('UPDATE admin SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [hashedPassword, id]);
};

const AdminsetResetToken = async (email, token, expiry) => {
  await pool.query('UPDATE admin SET reset_token = $1, reset_token_expires_at = $2 WHERE email = $3', [token, expiry, email]);
};

const findAdminByResetToken = async (token) => {
  const result = await pool.query('SELECT * FROM admin WHERE reset_token = $1 AND reset_token_expires_at > NOW()', [token]);
  return result.rows[0];
};

// const updateUserProfile = async (id, data) => {
//   const { name, mobile, dob, gender, state, city } = data;
//   const result = await pool.query(
//     `UPDATE admin SET
//       name = $1,
//       mobile = $2,
//       dob = $3,
//       gender = $4,
//       state = $5,
//       city = $6,
//       updated_at = CURRENT_TIMESTAMP
//      WHERE id = $7 RETURNING *`,
//     [name, mobile, dob, gender, state, city, id]
//   );
//   return result.rows[0];
// };

// module.exports = { createUser, findUserByEmail, findUserById, updatePassword, setResetToken, findUserByResetToken, updateUserProfile };
module.exports = { createAdmin, findAdminByEmail, findAdminById, AdminupdatePassword, AdminsetResetToken, findAdminByResetToken };
