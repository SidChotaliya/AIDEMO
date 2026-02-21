const express = require('express');
const adminController = require('../controller/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/authorizationMiddleware');

const router = express.Router();

router.get(
  '/dashboard-stats',
  authMiddleware.authenticate,
  authorizeRoles('admin'),
  adminController.getDashboardStats
);

module.exports = router;
