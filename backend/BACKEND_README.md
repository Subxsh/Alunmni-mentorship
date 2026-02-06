# 🎓 Alumni Portal - Backend Setup Guide

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL Server (v5.7 or higher)
- npm or yarn package manager

## 🚀 Installation & Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file from the template:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=alumni_portal
DB_PORT=3306
DB_DIALECT=mysql

JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRY=7d

PORT=5000
NODE_ENV=development
```

### Step 3: Create Database

You can either:

**Option A: Using MySQL CLI**
```bash
mysql -u root -p < database/schema.sql
```

**Option B: Sequelize will auto-sync on first run** (ensure NODE_ENV is not production)

### Step 4: Seed Database with Sample Data

```bash
node -e "require('./database/seed').default()"
```

Or add to package.json scripts:
```json
{
  "scripts": {
    "seed": "node -e \"require('./database/seed')()\""
  }
}
```

Then run:
```bash
npm run seed
```

### Step 5: Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will start on `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "student" // or "alumni"
}

Response: { success, message, user }
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}

Response: { success, message, token, user }
```

#### Logout
```
POST /api/auth/logout
Authorization: Bearer <token>

Response: { success, message }
```

### Profile Endpoints

#### Get User Profile
```
GET /api/profile
Authorization: Bearer <token>

Response: { success, user }
```

#### Get Profile by ID
```
GET /api/profile/:id
Authorization: Bearer <token>

Response: { success, user }
```

#### Update Profile
```
PUT /api/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "bio": "Student bio",
  "skills": ["JavaScript", "React"],
  "company": "Tech Company",
  "designation": "Developer",
  "phone": "+1234567890",
  "location": "San Francisco"
}

// For alumni:
{
  ...above,
  "graduation_year": 2015,
  "industry": "Technology",
  "experience_years": 8,
  "specialization": "Web Development",
  "mentoring_capacity": 5
}

Response: { success, message, user }
```

### Alumni Endpoints

#### Get All Alumni (with pagination)
```
GET /api/alumni?page=1&limit=10&search=john&specialization=Web%20Development&industry=Technology
Authorization: Bearer <token>

Response: { success, data, pagination }
```

#### Get Alumni Detail
```
GET /api/alumni/:id
Authorization: Bearer <token>

Response: { success, alumni }
```

#### Get Alumni Statistics (Admin only)
```
GET /api/alumni/stats/all
Authorization: Bearer <token>

Response: { success, stats }
```

#### Approve Alumni as Mentor (Admin only)
```
PUT /api/alumni/:id/approve
Authorization: Bearer <token>

Response: { success, message }
```

### Mentorship Endpoints

#### Send Mentorship Request
```
POST /api/mentorship/request
Authorization: Bearer <token>
Content-Type: application/json

{
  "alumni_id": 5,
  "message": "I'm interested in learning web development"
}

Response: { success, message, request }
```

#### Get Pending Requests (Alumni)
```
GET /api/mentorship/requests?status=pending
Authorization: Bearer <token>

Response: { success, requests }
```

#### Get Student's Requests
```
GET /api/mentorship/my-requests
Authorization: Bearer <token>

Response: { success, requests }
```

#### Accept Request
```
PUT /api/mentorship/:id/accept
Authorization: Bearer <token>

Response: { success, message, request }
```

#### Reject Request
```
PUT /api/mentorship/:id/reject
Authorization: Bearer <token>
Content-Type: application/json

{
  "rejection_reason": "Currently at capacity"
}

Response: { success, message, request }
```

### Session Endpoints

#### Schedule Session
```
POST /api/session/schedule
Authorization: Bearer <token>
Content-Type: application/json

{
  "request_id": 1,
  "session_date": "2024-02-15T10:00:00Z",
  "duration_minutes": 60,
  "mode": "video", // or "audio", "in-person", "chat"
  "meeting_link": "https://zoom.us/j/123456789",
  "notes": "Discuss career path"
}

Response: { success, message, session }
```

#### Get Sessions
```
GET /api/session?status=scheduled
Authorization: Bearer <token>

Response: { success, sessions }
```

#### Get Session Details
```
GET /api/session/:id
Authorization: Bearer <token>

Response: { success, session }
```

#### Update Session Status
```
PUT /api/session/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "completed" // or "cancelled"
}

Response: { success, message, session }
```

#### Cancel Session
```
DELETE /api/session/:id
Authorization: Bearer <token>

Response: { success, message }
```

### Resource Endpoints

#### Upload Resource
```
POST /api/resource/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- file: <file>
- session_id: 1
- description: "Learning materials for web development"

Response: { success, message, resource }
```

#### Get Session Resources
```
GET /api/resource/session/:session_id
Authorization: Bearer <token>

Response: { success, resources }
```

#### Download Resource
```
GET /api/resource/download/:id
Authorization: Bearer <token>

Response: File download
```

#### Delete Resource
```
DELETE /api/resource/:id
Authorization: Bearer <token>

Response: { success, message }
```

### Feedback Endpoints

#### Submit Feedback
```
POST /api/feedback
Authorization: Bearer <token>
Content-Type: application/json

{
  "session_id": 1,
  "to_user_id": 5,
  "rating": 5,
  "comments": "Great mentor!",
  "professionalism": 5,
  "knowledge": 5,
  "communication": 4,
  "timeliness": 5
}

Response: { success, message, feedback }
```

#### Get User's Feedback
```
GET /api/feedback/:id
Authorization: Bearer <token>

Response: { success, feedback, stats }
```

#### Get Feedback Given
```
GET /api/feedback/my/given
Authorization: Bearer <token>

Response: { success, feedback }
```

#### Get Session Feedback
```
GET /api/feedback/session/:session_id
Authorization: Bearer <token>

Response: { success, feedback }
```

### Admin Endpoints

#### Get Analytics Dashboard
```
GET /api/admin/analytics?startDate=2024-01-01&endDate=2024-02-01
Authorization: Bearer <token>

Response: { success, analytics }
```

#### Get User Statistics
```
GET /api/admin/users/stats
Authorization: Bearer <token>

Response: { success, stats }
```

#### Get Top Alumni
```
GET /api/admin/alumni/top?limit=10
Authorization: Bearer <token>

Response: { success, alumni }
```

#### Get System Health
```
GET /api/admin/health
Authorization: Bearer <token>

Response: { success, report }
```

#### Get Mentorship Report
```
GET /api/admin/mentorship/report?startDate=2024-01-01&endDate=2024-02-01
Authorization: Bearer <token>

Response: { success, report }
```

## 🔒 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based auth
- **CORS Protection**: Configurable origin restrictions
- **Input Validation**: Express-validator for all inputs
- **SQL Injection Prevention**: Sequelize ORM parameterization
- **Rate Limiting**: Can be added via express-rate-limit
- **HTTPS**: Use in production
- **Environment Variables**: Sensitive data in .env

## 📊 Database Schema

### Tables:
- `users` - Core user data
- `profiles` - User profile information
- `alumni_profiles` - Alumni-specific data
- `mentorship_requests` - Mentorship workflow
- `sessions` - Scheduled sessions
- `resources` - Session materials
- `feedback` - Session feedback and ratings

## 🧪 Testing

### Test Credentials (after seeding):

**Admin:**
- Email: admin@alumni.com
- Password: admin123

**Student:**
- Email: student1@alumni.com
- Password: student123

**Alumni:**
- Email: alumni1@alumni.com
- Password: alumni123

## 📦 Project Structure

```
backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── profileController.js # Profile management
│   ├── alumniController.js  # Alumni management
│   ├── mentorshipController.js
│   ├── sessionController.js
│   ├── resourceController.js
│   ├── feedbackController.js
│   └── adminController.js   # Admin analytics
├── models/
│   ├── User.js
│   ├── Profile.js
│   ├── AlumniProfile.js
│   ├── MentorshipRequest.js
│   ├── Session.js
│   ├── Resource.js
│   ├── Feedback.js
│   └── index.js             # Model associations
├── routes/
│   ├── authRoutes.js
│   ├── profileRoutes.js
│   ├── alumniRoutes.js
│   ├── mentorshipRoutes.js
│   ├── sessionRoutes.js
│   ├── resourceRoutes.js
│   ├── feedbackRoutes.js
│   └── adminRoutes.js
├── middleware/
│   ├── auth.js              # JWT verification
│   ├── authorize.js         # Role-based access
│   └── errorHandler.js      # Global error handling
├── database/
│   ├── schema.sql           # SQL schema
│   └── seed.js              # Sample data
├── uploads/                 # Uploaded resources
├── server.js                # Main server file
├── package.json
├── .env.example
└── .gitignore
```

## 🚨 Common Issues & Solutions

### Database Connection Error
- Ensure MySQL is running
- Check DB credentials in .env
- Verify database exists

### Port Already in Use
- Change PORT in .env
- Or: `lsof -i :5000` and kill the process

### JWT Token Issues
- Ensure token is in Authorization header: `Bearer <token>`
- Check JWT_SECRET matches between encode/decode
- Verify token hasn't expired

### File Upload Issues
- Check `uploads/` folder exists and is writable
- Verify file type is allowed
- Check MAX_FILE_SIZE in .env

## 📝 Environment Variables Reference

```env
# Database
DB_HOST=localhost           # MySQL host
DB_USER=root               # MySQL user
DB_PASSWORD=password       # MySQL password
DB_NAME=alumni_portal      # Database name
DB_PORT=3306               # MySQL port
DB_DIALECT=mysql           # mysql, postgres

# JWT
JWT_SECRET=your_secret     # Sign tokens with this
JWT_EXPIRY=7d              # Token expiration time

# Server
PORT=5000                  # Server port
NODE_ENV=development       # development, production

# File Upload
UPLOAD_DIR=uploads/        # Upload directory
MAX_FILE_SIZE=5242880      # 5MB in bytes
```

## 🔧 Useful Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Seed database
npm run seed

# View database schema
mysql -u root alumni_portal < database/schema.sql
```

## 🤝 Contributing

- Follow REST API conventions
- Add proper error handling
- Use meaningful commit messages
- Test before pushing

## 📧 Support

For issues or questions, refer to the API documentation above.

---

**Version**: 1.0.0  
**Last Updated**: February 2024  
**Status**: Ready for Development ✅
