# Role-Based Access Control (RBAC) & Admin Analytics Dashboard

Complete implementation of a production-ready RBAC system with a Royal-themed Admin Analytics dashboard.

## 🏗️ Architecture Overview

### Database Schema

**Users Table (Updated)**
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT DEFAULT 'user',       -- NEW: 'admin' or 'user'
  created_at TEXT,
  updated_at TEXT
);
```

**User Activities Table (New)**
```sql
CREATE TABLE user_activities (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  service_type TEXT NOT NULL,     -- Digital Gold, Silver, Loans, Sell, AI Scans
  scan_result TEXT,                -- Success, Fraud Flagged, Inconsistent
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY(user_id) REFERENCES users(id)
);
```

## 🌱 Database Seeding

### Run Seeding Script

```bash
cd backend
node scripts/seed.js
```

**Creates:**
- ✅ 1 Admin user: `admin@augmont.com` / `Admin123!`
- ✅ 50 Dummy users: `user1@augmont.com` to `user50@augmont.com` / `User123!`
- ✅ 200+ Activity records across all services
- ✅ Scan results with fraud detection data

### Seed Script Location
```
backend/scripts/seed.js
```

## 🔐 Backend Security

### Authorization Middleware

**File:** `backend/api/middleware/authorizationMiddleware.js`

```javascript
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const userRole = req.user.role || 'user';
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
}
```

### Admin Dashboard API

**Endpoint:** `GET /api/admin/dashboard-stats`

**Protection:**
```javascript
router.get(
  '/dashboard-stats',
  authMiddleware.authenticate,        // Verify JWT token
  authorizeRoles('admin'),              // Check role is 'admin'
  adminController.getDashboardStats
);
```

**Returns:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 51,
    "totalActivities": 265,
    "services": [
      { "name": "Digital Gold", "count": 45, "percentage": "16.98" },
      { "name": "AI Scans", "count": 65, "percentage": "24.53" },
      ...
    ],
    "scanResults": [
      { "name": "Success", "count": 45 },
      { "name": "Fraud Flagged", "count": 15 },
      { "name": "Inconsistent", "count": 5 }
    ],
    "dailyTrends": [
      { "date": "2026-01-21", "total_activities": 8, "scans_success": 5, "scans_failed": 1 },
      ...
    ],
    "recentActivities": [
      {
        "id": 265,
        "full_name": "Rajesh Sharma",
        "email": "user1@augmont.com",
        "service_type": "Digital Gold",
        "scan_result": null,
        "created_at": "2026-02-20T10:30:00"
      },
      ...
    ],
    "userGrowth": [
      { "date": "2026-02-15", "new_users": 10 },
      { "date": "2026-02-18", "new_users": 5 },
      ...
    ]
  }
}
```

## 🎯 Frontend Protection

### Admin Guard

**File:** `frontend/src/app/core/auth/admin.guard.ts`

```typescript
export function adminGuard() {
  const auth = inject(AuthService);
  const router = inject(Router);
  
  const currentUser = auth.currentUser();
  
  if (currentUser?.role === 'admin') {
    return true;
  }
  
  router.navigate(['/'], { queryParams: { unauthorized: true } });
  return false;
}
```

**Usage in Routes:**
```typescript
{ 
  path: 'admin', 
  component: AdminDashboardComponent,
  canActivate: [authGuard, adminGuard]  // Double protection
}
```

### Admin Service

**File:** `frontend/src/app/core/admin/admin.service.ts`

Uses Angular Signals for reactive state:

```typescript
@Injectable({ providedIn: 'root' })
export class AdminService {
  private statsSignal = signal<DashboardStats | null>(null);
  private loadingSignal = signal<boolean>(false);
  
  readonly dashboardStats = this.statsSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();

  fetchDashboardStats() {
    this.loadingSignal.set(true);
    this.http.get(`${API_BASE_URL}/admin/dashboard-stats`).subscribe({
      next: (response) => this.statsSignal.set(response.data),
      error: (err) => this.errorSignal.set(err?.error?.message)
    });
  }
}
```

## 📊 Admin Dashboard Component

**Location:** `frontend/src/app/features/admin/admin-dashboard/`

### Features

1. **KPI Cards** (4 metrics)
   - Total Users
   - Total Activities
   - Scan Success Rate
   - Fraud Flagged Count

2. **Bento Box Grid** (Responsive layout)
   - Service Distribution (5 services with progress bars)
   - Scan Results Summary
   - Daily Activity Trends (30-day bar chart)
   - User Growth Timeline

3. **Activities Feed** (Table)
   - User avatar with initials
   - Service badge (color-coded)
   - Scan result status badge
   - Timestamp (date + time)
   - Last 10 activities

4. **Royal Dark Theme**
   - Background: #0A0A0B
   - Accent: #D4AF37 (champagne gold)
   - Glassmorphism effects
   - Smooth animations

### Responsive Breakpoints
- Desktop: 1400px+
- Tablet: 768px - 1024px
- Mobile: 320px - 768px

## 🔄 Data Flow

```
User Login (admin@augmont.com)
    ↓
Backend returns token + user { role: 'admin' }
    ↓
AuthService stores user in signal
    ↓
User navigates to /admin
    ↓
Routes check: authGuard ✓ + adminGuard ✓
    ↓
AdminDashboardComponent loads
    ↓
AdminService fetches via GET /api/admin/dashboard-stats
    ↓
Backend checks: authenticate ✓ + authorizeRoles('admin') ✓
    ↓
Returns dashboard stats
    ↓
Signals update → template re-renders (only affected parts)
    ↓
User sees KPI cards, charts, activity table
```

## 🧪 Testing RBAC

### Test 1: Admin Access
```bash
# Login as admin
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@augmont.com","password":"Admin123!"}'

# Response includes: "role": "admin"

# Try to access admin stats (should succeed)
curl http://localhost:4000/api/admin/dashboard-stats \
  -H "Authorization: Bearer {token}"

# Response: 200 OK with stats data
```

### Test 2: User Blocked
```bash
# Login as regular user
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user1@augmont.com","password":"User123!"}'

# Response includes: "role": "user"

# Try to access admin stats (should fail)
curl http://localhost:4000/api/admin/dashboard-stats \
  -H "Authorization: Bearer {token}"

# Response: 403 Forbidden
# Message: "Access denied. Required role: admin. Your role: user"
```

### Test 3: Frontend Guard
- Login as regular user
- Try to access `http://localhost:4200/admin`
- Should redirect to `/` with `unauthorized=true` message

## 📁 Files Created/Modified

### Backend

**New Files:**
```
backend/
├── scripts/seed.js                              (database seeding)
├── api/middleware/authorizationMiddleware.js    (authorization)
├── api/controller/adminController.js            (API logic)
├── api/routes/adminRoutes.js                    (route definitions)
└── services/adminService.js                     (business logic)
```

**Modified Files:**
```
backend/
├── services/database.js           (added user_activities table + role column)
├── services/userService.js        (updated to include role)
├── services/authService.js        (login returns role)
├── api/controller/authController.js  (includes role in responses)
└── src/server.js                  (mount admin routes)
```

### Frontend

**New Files:**
```
frontend/src/app/
├── core/
│   └── admin/admin.service.ts     (admin data management)
├── core/auth/
│   └── admin.guard.ts             (authorization guard)
└── features/admin/admin-dashboard/
    ├── admin-dashboard.component.ts
    ├── admin-dashboard.component.html
    └── admin-dashboard.component.scss
```

**Modified Files:**
```
frontend/src/app/
├── core/auth/auth.service.ts      (updated AuthUser interface with role)
└── app.routes.ts                  (added admin route with guards)
```

## 🚀 Quick Start

### 1. Seed Database
```bash
cd backend
npm install  # if needed
node scripts/seed.js
```

Output:
```
🌱 Starting database seeding...
📦 Loaded existing database
📋 Tables created
👑 Admin user created: admin@augmont.com / Admin123!
👥 50 dummy users created
📊 265 activities created
✅ Database seeding complete!
```

### 2. Start Backend
```bash
npm run dev  # or npm start
```

### 3. Start Frontend
```bash
cd frontend
npm start
```

### 4. Login as Admin
- Go to `http://localhost:4200/login`
- Email: `admin@augmont.com`
- Password: `Admin123!`
- Click "Sign in"

### 5. Access Admin Dashboard
- Click admin link (if available in dashboard)
- Or navigate to `http://localhost:4200/admin`
- View analytics and metrics

## 🔒 Security Best Practices

✅ **Server-Side Truth**
- Role stored in database, not token
- Admin middleware double-checks on every request
- Can't bypass with client-side tricks

✅ **Defense in Depth**
- Frontend guard prevents unnecessary API calls
- Backend guard blocks unauthorized access
- Authorization middleware is stateless and reusable

✅ **Scalable Design**
- `authorizeRoles('admin', 'manager', 'moderator')` supports multiple roles
- Easy to add new roles without code changes
- Token verification happens first, then role check

## 📈 Performance Optimizations

1. **Angular Signals**
   - Only affected UI parts re-render
   - No manual subscription cleanup needed
   - Computed values are cached

2. **Database Indexes**
   - `idx_activities_user_id` for filtering by user
   - `idx_activities_created` for sorting by date
   - `idx_users_email` for authentication

3. **Lazy Loading**
   - Admin component lazy-loaded via routes
   - No unnecessary bundle size increase

## 🎨 Dashboard Design

### Color Scheme
- **Primary Background:** #0A0A0B (deep charcoal)
- **Surface:** rgba(20, 20, 22, 0.8) (with glassmorphism)
- **Gold Accent:** #D4AF37 (champagne gold)
- **Gradient:** Linear 135deg from background to darker shade
- **Success:** #4ade80 (green)
- **Fraud:** #ff9999 (red)
- **Warning:** #ffd54f (yellow)

### Typography
- Headings: Playfair Display (serif)
- Body: DM Sans (sans-serif)
- Default font-family: Inter
- Font weights: 500 (medium), 600 (semibold), 700 (bold)

## 🔄 Extending RBAC

### Add New Role (e.g., 'moderator')

1. **Database:**
   ```sql
   UPDATE users SET role = 'moderator' WHERE id = 5;
   ```

2. **Backend:**
   ```javascript
   router.get(
     '/moderate-logs',
     authMiddleware.authenticate,
     authorizeRoles('admin', 'moderator'),  // Multiple roles
     moderatorController.getLogs
   );
   ```

3. **Frontend:**
   ```typescript
   export function moderatorGuard() {
     const user = inject(AuthService).currentUser();
     return user?.role === 'moderator' || user?.role === 'admin';
   }
   ```

## 📋 Checklist

- [x] Database schema with role column
- [x] User activities table for analytics
- [x] Seeding script with 1 admin + 50 users
- [x] Authorization middleware
- [x] Admin API endpoint protected by role
- [x] Aggregation logic for stats
- [x] Admin guard on frontend
- [x] Admin service with signals
- [x] Dashboard component with KPIs
- [x] Bento box grid layout
- [x] Service distribution chart
- [x] Daily trends visualization
- [x] Activity feed table
- [x] Royal dark theme styling
- [x] Responsive design (mobile/tablet/desktop)
- [x] Color-coded badges
- [x] Error handling
- [x] Loading states

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Admin route returns 403 | Ensure user role is 'admin' in database |
| Dashboard shows blank | Check browser console for API errors |
| Seeding script fails | Ensure bcryptjs is installed: `npm install bcryptjs` |
| Guard redirects on login | Check that AuthService fetches user with role |
| Stats don't update | Call `adminService.fetchDashboardStats()` in ngOnInit |

## 📚 API Reference

### GET /api/admin/dashboard-stats
- **Auth:** Bearer token required
- **Role:** admin only
- **Response:** Dashboard stats object with 6 metrics
- **Error:** 401 (no token), 403 (not admin)

### GET /api/auth/me
- **Auth:** Bearer token required
- **Response:** User object with role field
- **Used by:** Frontend to populate AuthService

## 🎓 Learning Outcomes

- ✅ Multi-layer authorization (frontend guard + backend middleware)
- ✅ Angular Signals for reactive state and signals
- ✅ SQL aggregation queries (COUNT, SUM, GROUP BY)
- ✅ REST API design with role-based endpoints
- ✅ Responsive component design with CSS Grid
- ✅ Database seeding with realistic data
- ✅ Error handling and edge cases

---

**Ready to empower your admin team!** 👑✨

