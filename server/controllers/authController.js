const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { createUser, findUserByEmail, updatePassword, setResetToken, findUserByResetToken, updateUserProfile } = require('../models/userModel');

const register = async (req, res) => {
  const { name, email, password, mobile, dob, gender, state, city } = req.body;
  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await createUser(name, email, hashedPassword, mobile, dob, gender, state, city);
    res.status(201).json({ message: 'User registered successfully', user: newUser });
  } catch (err) {
    console.error(err); 
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await findUserByEmail(email);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await findUserByEmail(email);
    if (!user) return res.status(404).json({ message: 'Email not found' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await setResetToken(email, token, expiry);

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    await sendEmail(email, 'Reset Password', `<p>Click <a href="${resetUrl}">here</a> to reset your password.</p>`);

    res.json({ message: 'Password reset link sent' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reset email', error: err.message });
  }
};

const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  try {
    const user = await findUserByResetToken(token);
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

    const hashed = await bcrypt.hash(password, 10);
    await updatePassword(user.id, hashed);
    await setResetToken(user.email, null, null);

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Password reset failed', error: err.message });
  }
};

const changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;
  try {
    const user = await findUserByEmail(req.user.email);
    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid) return res.status(400).json({ message: 'Old password incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await updatePassword(userId, hashed);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Change password failed', error: err.message });
  }
};

const updateProfile = async (req, res) => {
  const userId = req.user.id;
  const { name, mobile, dob, gender, state, city } = req.body;

  try {
    const updated = await updateUserProfile(userId, { name, mobile, dob, gender, state, city });
    res.json({ message: 'Profile updated successfully', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Profile update failed', error: err.message });
  }
};

const logout = async (req, res) => {
  try {
    // Instruct client to delete the token
    res.json({ message: 'Logout successful. Please delete token on client side.' });
  } catch (err) {
    res.status(500).json({ message: 'Logout failed', error: err.message });
  }
};

module.exports = { register, login, forgotPassword, resetPassword, changePassword, logout, updateProfile };