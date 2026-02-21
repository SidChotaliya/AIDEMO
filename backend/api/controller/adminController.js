const adminService = require('../../services/adminService');

async function getDashboardStats(req, res) {
  try {
    const stats = adminService.getDashboardStats();
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
}

module.exports = { getDashboardStats };
