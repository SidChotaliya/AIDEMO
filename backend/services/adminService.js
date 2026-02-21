const db = require('./database');

function getDashboardStats() {
  // Total users
  const userCountResult = db.queryOne('SELECT COUNT(*) as total FROM users;');
  const totalUsers = userCountResult?.total || 0;

  // Service split
  const serviceData = db.queryAll(`
    SELECT service_type, COUNT(*) as count 
    FROM user_activities 
    GROUP BY service_type
    ORDER BY count DESC;
  `);

  const totalActivities = serviceData.reduce((sum, item) => sum + item.count, 0);
  const services = serviceData.map(item => ({
    name: item.service_type,
    count: item.count,
    percentage: totalActivities > 0 ? ((item.count / totalActivities) * 100).toFixed(2) : 0
  }));

  // Scan results breakdown (for AI Scans service)
  const scanResults = db.queryAll(`
    SELECT scan_result, COUNT(*) as count 
    FROM user_activities 
    WHERE service_type = 'AI Scans' AND scan_result IS NOT NULL
    GROUP BY scan_result
    ORDER BY count DESC;
  `);

  // Daily trends (last 30 days)
  const dailyTrends = db.queryAll(`
    SELECT 
      DATE(created_at) as date,
      COUNT(*) as total_activities,
      SUM(CASE WHEN service_type = 'AI Scans' AND scan_result = 'Success' THEN 1 ELSE 0 END) as scans_success,
      SUM(CASE WHEN service_type = 'AI Scans' AND scan_result IN ('Fraud Flagged', 'Inconsistent') THEN 1 ELSE 0 END) as scans_failed
    FROM user_activities
    WHERE created_at >= datetime('now', '-30 days')
    GROUP BY DATE(created_at)
    ORDER BY date ASC;
  `);

  // Recent activities
  const recentActivities = db.queryAll(`
    SELECT 
      u.id,
      u.full_name,
      u.email,
      ua.service_type,
      ua.scan_result,
      ua.created_at
    FROM user_activities ua
    JOIN users u ON ua.user_id = u.id
    ORDER BY ua.created_at DESC
    LIMIT 10;
  `);

  // User growth (by day for last 30 days)
  const userGrowth = db.queryAll(`
    SELECT 
      DATE(created_at) as date,
      COUNT(*) as new_users
    FROM users
    WHERE created_at >= datetime('now', '-30 days')
    GROUP BY DATE(created_at)
    ORDER BY date ASC;
  `);

  return {
    totalUsers,
    services,
    scanResults: scanResults.map(item => ({
      name: item.scan_result || 'Unknown',
      count: item.count
    })),
    dailyTrends,
    recentActivities,
    userGrowth,
    totalActivities
  };
}

module.exports = { getDashboardStats };
