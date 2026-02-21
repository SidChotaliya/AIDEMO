const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('./userService');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function hashPassword(plainPassword) {
  return bcrypt.hashSync(plainPassword, 10);
}

function comparePassword(plainPassword, hash) {
  return bcrypt.compareSync(plainPassword, hash);
}

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

async function register({ email, password, fullName }) {
  const existing = userService.findByEmail(email);
  if (existing) {
    const err = new Error('Email already registered');
    err.code = 'EMAIL_EXISTS';
    throw err;
  }
  const passwordHash = hashPassword(password);
  return userService.create({ email, passwordHash, fullName });
}

async function login({ email, password }) {
  const user = userService.findByEmail(email);
  if (!user || !comparePassword(password, user.password_hash)) {
    const err = new Error('Invalid email or password');
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }
  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  return {
    token,
    user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role }
  };
}

module.exports = {
  hashPassword,
  comparePassword,
  signToken,
  verifyToken,
  register,
  login
};
