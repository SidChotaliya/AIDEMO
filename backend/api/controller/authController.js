const authService = require('../../services/authService');

async function signup(req, res) {
  try {
    const { email, password, fullName } = req.body;
    const user = await authService.register({ email, password, fullName });
    const token = authService.signToken({ userId: user.id, email: user.email });
    return res.status(201).json({
      success: true,
      message: 'Account created',
      token,
      user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role }
    });
  } catch (err) {
    if (err.code === 'EMAIL_EXISTS') {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    throw err;
  }
}

async function login(req, res) {
  try {
    const result = await authService.login(req.body);
    return res.json({ success: true, ...result });
  } catch (err) {
    if (err.code === 'INVALID_CREDENTIALS') {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    throw err;
  }
}

function logout(req, res) {
  return res.json({ success: true, message: 'Logged out' });
}

function me(req, res) {
  return res.json({
    success: true,
    user: { id: req.user.id, email: req.user.email, fullName: req.user.full_name, role: req.user.role }
  });
}

module.exports = { signup, login, logout, me };
