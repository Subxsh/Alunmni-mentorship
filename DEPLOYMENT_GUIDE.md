# 🚀 Deployment Guide - Alumni Portal

## Prerequisites

- **Node.js**: v16+ installed
- **MySQL**: v8+ installed and running
- **npm**: v7+ installed

---

## Step 1: Database Setup

### 1.1 Create Database and Tables

```bash
# Login to MySQL
mysql -u root -p

# Execute the schema file
mysql -u root -p < backend/database/schema.sql
```

**OR** run the SQL manually:

```sql
-- Copy all content from backend/database/schema.sql and execute in MySQL Workbench
```

### 1.2 Verify Tables Created

```sql
USE alumni_portal;

SHOW TABLES;

-- Should show:
-- users, students, alumni, admins, mentorship_requests, sessions, 
-- resources, feedback, messages
```

### 1.3 Seed Demo Data (Optional)

```bash
cd backend
node database/seed.js
```

**OR** manually create demo users:

```sql
-- Student user
INSERT INTO users (name, email, password, role, is_active) 
VALUES ('Student One', 'student1@alumni.com', '$2b$10$hashed_password', 'student', TRUE);

-- Alumni user
INSERT INTO users (name, email, password, role, is_active) 
VALUES ('Alumni One', 'alumni1@alumni.com', '$2b$10$hashed_password', 'alumni', TRUE);

-- Admin user
INSERT INTO users (name, email, password, role, is_active) 
VALUES ('Admin User', 'admin@alumni.com', '$2b$10$hashed_password', 'admin', TRUE);

-- Create alumni profile
INSERT INTO alumni (user_id, company, designation, years_of_experience, place, specialization, passout_year)
VALUES (2, 'Tech Corp', 'Senior Engineer', 5, 'Bangalore', 'Full Stack Development', 2019);

-- Create student profile
INSERT INTO students (user_id, department, area_of_interest, passout_year)
VALUES (1, 'Computer Science', 'Web Development', 2024);
```

**Demo Login Credentials** (after seeding):
- **Student**: `student1@alumni.com` / `student123`
- **Alumni**: `alumni1@alumni.com` / `alumni123`
- **Admin**: `admin@alumni.com` / `admin123`

---

## Step 2: Backend Configuration

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Configure Environment Variables

Create `.env` file in `backend/` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=alumni_portal
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=http://localhost:5173
```

**Important**: Replace `your_mysql_password` and `JWT_SECRET` with your actual values.

### 2.3 Test Database Connection

```bash
node database/check.js
```

**Expected Output**:
```
✅ Database connection successful
✅ Tables found: users, students, alumni, ...
```

---

## Step 3: Frontend Configuration

### 3.1 Install Dependencies

```bash
cd frontend
npm install
```

### 3.2 Configure API Endpoint

Edit `frontend/src/api/axiosConfig.js`:

```javascript
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api', // Update port if different
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ... rest of the file
```

### 3.3 Build Frontend (Production)

```bash
npm run build
```

**Expected Output**:
```
✓ built in 3.45s
dist/index.html                   X.XX kB
dist/assets/index-xxxxx.js        XXX.XX kB
```

---

## Step 4: Start the Application

### 4.1 Development Mode

**Terminal 1** (Backend):
```bash
cd backend
npm run dev
# Or: node server.js
```

**Terminal 2** (Frontend):
```bash
cd frontend
npm run dev
```

**Access the application**:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

### 4.2 Production Mode

#### Option A: Serve Frontend from Backend

1. Copy frontend build to backend:
```bash
cd frontend
npm run build
cp -r dist ../backend/public
```

2. Update `backend/server.js` to serve static files:
```javascript
// Add before routes
app.use(express.static(path.join(__dirname, 'public')));

// Add after all API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
```

3. Start backend only:
```bash
cd backend
npm start
```

Access: `http://localhost:5000`

#### Option B: Deploy Separately

**Backend** (e.g., Heroku, Railway, EC2):
- Deploy backend to cloud service
- Set environment variables
- Update DATABASE URL
- Enable CORS for frontend domain

**Frontend** (e.g., Vercel, Netlify, S3):
- Deploy frontend build folder
- Update `axiosConfig.js` with production API URL
- Configure SPA routing redirects

---

## Step 5: Verify Installation

### 5.1 Test Login Flow

1. Navigate to `http://localhost:5173` (or your URL)
2. Click "Login"
3. Use demo credentials:
   - Alumni: `alumni1@alumni.com` / `alumni123`
4. Verify redirect to `/alumni/dashboard`

### 5.2 Test Alumni Features

1. **Dashboard**: Check stats cards display (Pending Requests, Active Mentorships, Unread Messages)
2. **My Profile**: 
   - Click "My Profile" 
   - Verify name/email are read-only
   - Update company, designation
   - Click "Save" - Should show success message
3. **Mentorship Requests**:
   - Click "Mentorship Requests"
   - Verify tabs work (All, Pending, Accepted, Declined)
   - Click "Accept" on a request
   - Verify status changes to "Accepted"
4. **Messages**:
   - Click "Messages"
   - Select a conversation (must have accepted request)
   - Send a test message
   - Verify message appears

### 5.3 Test Security

1. **Alumni Directory Block**:
   - Login as alumni
   - Try to access: `http://localhost:5173/alumni` (alumni list)
   - Should not see other alumni profiles

2. **API Security**:
   - Login as alumni
   - Open browser DevTools → Network tab
   - Try: `GET /api/alumni` → Should return 403 Forbidden
   - Try: `PUT /api/alumni/999` (different user) → Should return 403

3. **Chat Security**:
   - Login as alumni
   - Try to send message to student without accepted request
   - Should see error: "No accepted mentorship relationship"

---

## Step 6: Production Checklist

### Security
- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS (SSL certificates)
- [ ] Update CORS to allow only production frontend domain
- [ ] Disable MySQL root user access
- [ ] Use environment-specific database credentials
- [ ] Add rate limiting middleware
- [ ] Enable helmet.js for security headers

### Performance
- [ ] Enable gzip compression on backend
- [ ] Optimize frontend bundle size
- [ ] Add CDN for static assets
- [ ] Enable Redis for session caching (optional)
- [ ] Add database indexes (already in schema.sql)

### Monitoring
- [ ] Set up error logging (Winston, Sentry)
- [ ] Add API response time monitoring
- [ ] Configure database backup schedule
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)

### Documentation
- [ ] Document API endpoints (Swagger/OpenAPI)
- [ ] Create user manual
- [ ] Add admin guide for user management

---

## Step 7: Troubleshooting

### Issue: "Cannot connect to database"

**Solution**:
1. Verify MySQL is running: `mysql -u root -p`
2. Check database credentials in `.env`
3. Ensure `alumni_portal` database exists
4. Run: `node backend/database/check.js`

---

### Issue: "CORS error" when calling API

**Solution**:
1. Check `CORS_ORIGIN` in backend `.env` matches frontend URL
2. Update `backend/server.js`:
```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
```

---

### Issue: "401 Unauthorized" on protected routes

**Solution**:
1. Check if JWT token is stored: Open DevTools → Application → localStorage → `token`
2. Verify token is sent in requests: DevTools → Network → Headers → Authorization
3. Check `JWT_SECRET` matches between .env and code
4. Login again to get fresh token

---

### Issue: "Cannot GET /alumni/dashboard" in production

**Solution**:
This is a SPA routing issue. Add catch-all route in backend:
```javascript
// backend/server.js (after API routes)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
```

---

### Issue: Frontend build fails

**Solution**:
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Step 8: Sample Nginx Configuration (Production)

If deploying to VPS with Nginx:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend (SPA)
    location / {
        root /var/www/alumni-portal/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🎉 Deployment Complete!

Your Alumni-Student Interaction Portal is now ready for use!

**Quick Start Commands**:
```bash
# Development
Terminal 1: cd backend && npm run dev
Terminal 2: cd frontend && npm run dev

# Production
cd backend && npm start
```

**Access URLs**:
- **Development**: http://localhost:5173
- **Production**: https://yourdomain.com

**Support**: Check logs in `backend/logs/` for errors.
