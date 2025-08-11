const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { createAdmin, findAdminByEmail, AdminupdatePassword, AdminsetResetToken, findAdminByResetToken } = require('../models/adminModel');

const adminregister = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await findAdminByEmail(email);
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = await createAdmin(username, email, hashedPassword);
    res.status(201).json({ message: 'Admin registered successfully', admin: newAdmin });
  } catch (err) {
    console.error(err); 
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

const adminlogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await findAdminByEmail(email);
    if (!admin) return res.status(404).json({ message: 'admin not found' });

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    // Send token in HttpOnly Cookie
    res.cookie('admin_token', token, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === 'production', // in production use true
      secure: false,
      sameSite: 'Lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    // res.json({ success: true, message: 'Admin Login successful', token });
    res.json({
      success: true,
      message: 'Admin Login successful',
      token,
      user: {
        id: admin.id,
        email: admin.email,
        username: admin.username
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

const adminforgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const admin = await findAdminByEmail(email);
    if (!admin) return res.status(404).json({ message: 'Email not found' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await AdminsetResetToken(email, token, expiry);

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    await sendEmail(email, 'Reset Password', `<p>Click <a href="${resetUrl}">here</a> to reset your password.</p>`);

    res.json({ message: 'Password reset link sent' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reset email', error: err.message });
  }
};

const adminresetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  try {
    const admin = await findAdminByResetToken(token);
    if (!admin) return res.status(400).json({ message: 'Invalid or expired token' });

    const hashed = await bcrypt.hash(password, 10);
    await AdminupdatePassword(admin.id, hashed);
    await AdminsetResetToken(admin.email, null, null);

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Password reset failed', error: err.message });
  }
};

const adminchangePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const adminId = req.admin.id;
  try {
    const admin = await findAdminByEmail(req.admin.email);
    const valid = await bcrypt.compare(oldPassword, admin.password);
    if (!valid) return res.status(400).json({ message: 'Old password incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await AdminupdatePassword(adminId, hashed);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Change password failed', error: err.message });
  }
};

// const updateProfile = async (req, res) => {
//   const userId = req.user.id;
//   const { name, mobile, dob, gender, state, city } = req.body;

//   try {
//     const updated = await updateUserProfile(userId, { name, mobile, dob, gender, state, city });
//     res.json({ message: 'Profile updated successfully', user: updated });
//   } catch (err) {
//     res.status(500).json({ message: 'Profile update failed', error: err.message });
//   }
// };

const adminlogout = async (req, res) => {
  try {
    // Instruct client to delete the token
    // res.json({ message: 'Logout successful. Please delete token on client side.' });
    res.clearCookie('admin_token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      // maxAge: 1 * 60 * 60 * 1000 // 1 hour
    });
    res.json({ message: 'Logout successful' });

  } catch (err) {
    res.status(500).json({ message: 'Logout failed', error: err.message });
  }
};

module.exports = { adminregister, adminlogin, adminforgotPassword, adminresetPassword, adminchangePassword, adminlogout };