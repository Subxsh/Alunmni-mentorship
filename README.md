# 🎓 Smart Alumni-Student Interaction Portal

A complete full-stack web application for structured mentorship, session scheduling, resource sharing, and analytics between alumni and students.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)

## 🛠️ Tech Stack

### Frontend
- **Vite** - Build tool and dev server
- **React 18** - UI library
- **React Router DOM** - Routing
- **Axios** - HTTP client
- **Lucide React** - Icon library
- **Context API** - State management

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **Sequelize** - ORM for database
- **MySQL/PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Multer** - File upload handling

## ✨ Features

### User Management
- ✅ Role-based registration (Student, Alumni, Admin)
- ✅ JWT authentication and authorization
- ✅ Secure password hashing
- ✅ User profile management
- ✅ Alumni profile with expertise areas

### Mentorship System
- ✅ Browse alumni profiles
- ✅ Send mentorship requests
- ✅ Accept/Reject requests with reasons
- ✅ Auto-generate mentorship status tracking
- ✅ Support for multiple mentor relationships

### Session Management
- ✅ Schedule 1-on-1 mentorship sessions
- ✅ Multiple session modes (video, audio, in-person, chat)
- ✅ Session tracking and status updates
- ✅ Session cancellation

### Resource Sharing
- ✅ Upload files during sessions
- ✅ Support for documents, images, videos
- ✅ File size validation (max 5MB)
- ✅ Download uploaded resources
- ✅ Resource deletion

### Feedback & Analytics
- ✅ Multi-criteria feedback ratings
- ✅ Rating breakdown (professionalism, knowledge, communication, timeliness)
- ✅ Mentor and session analytics
- ✅ Admin dashboard with system metrics
- ✅ User statistics by role

### Admin Features
- ✅ System analytics dashboard
- ✅ User management and approval
- ✅ Alumni mentor approval
- ✅ Mentorship reports
- ✅ Health monitoring

## 📁 Project Structure

```
alumni-portal/
│
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── profileController.js
│   │   ├── alumniController.js
│   │   ├── mentorshipController.js
│   │   ├── sessionController.js
│   │   ├── resourceController.js
│   │   ├── feedbackController.js
│   │   └── adminController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Profile.js
│   │   ├── AlumniProfile.js
│   │   ├── MentorshipRequest.js
│   │   ├── Session.js
│   │   ├── Resource.js
│   │   ├── Feedback.js
│   │   └── index.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── alumniRoutes.js
│   │   ├── mentorshipRoutes.js
│   │   ├── sessionRoutes.js
│   │   ├── resourceRoutes.js
│   │   ├── feedbackRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   ├── authorize.js         # Role-based access
│   │   └── errorHandler.js
│   ├── database/
│   │   ├── schema.sql           # SQL schema
│   │   └── seed.js              # Sample data
│   ├── uploads/                 # Uploaded files
│   ├── server.js                # Main server file
│   ├── package.json
│   ├── .env.example
│   └── BACKEND_README.md
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── axiosConfig.js   # Axios setup
    │   │   └── apiService.js    # API calls
    │   ├── components/          # Reusable components
    │   ├── context/
    │   │   └── AuthContext.jsx  # Auth state
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Register.jsx
    │   │   ├── Login.jsx
    │   │   ├── StudentDashboard.jsx
    │   │   ├── AlumniDashboard.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   ├── Profile.jsx
    │   │   ├── AlumniList.jsx
    │   │   └── Logout.jsx
    │   ├── routes/
    │   │   └── ProtectedRoute.jsx
    │   ├── styles/
    │   │   └── global.css       # Global styles
    │   ├── utils/
    │   │   └── helpers.js       # Utility functions
    │   ├── App.jsx              # Main app component
    │   └── main.jsx             # Entry point
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── FRONTEND_README.md
```

## 🚀 Installation

### Prerequisites
- Node.js v14+ (with npm or yarn)
- MySQL 5.7+ or PostgreSQL
- Git

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure your database in .env:**
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=alumni_portal
   DB_PORT=3306
   DB_DIALECT=mysql
   JWT_SECRET=your_secret_key
   PORT=5000
   ```

5. **Create database tables:**
   ```bash
   mysql -u root -p < database/schema.sql
   ```

6. **Seed sample data:**
   ```bash
   npm run seed
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

## ▶️ Running the Application

### Terminal 1 - Backend Server

```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

### Terminal 2 - Frontend Development Server

```bash
cd frontend
npm run dev
# App opens on http://localhost:5173
```

## 🔐 Test Credentials

After seeding the database, use these credentials:

| Role    | Email                 | Password    |
|---------|----------------------|-------------|
| Admin   | admin@alumni.com      | admin123    |
| Student | student1@alumni.com   | student123  |
| Alumni  | alumni1@alumni.com    | alumni123   |

## 📚 API Documentation

Detailed API documentation is available in [BACKEND_README.md](./backend/BACKEND_README.md)

### Key Endpoints

**Authentication:**
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get JWT
- `POST /api/auth/logout` - Logout

**Profile:**
- `GET /api/profile` - Get current user profile
- `PUT /api/profile` - Update profile
- `GET /api/profile/:id` - Get user profile by ID

**Alumni:**
- `GET /api/alumni` - List all alumni
- `GET /api/alumni/:id` - Get alumni details

**Mentorship:**
- `POST /api/mentorship/request` - Send mentorship request
- `GET /api/mentorship/requests` - Get pending requests
- `PUT /api/mentorship/:id/accept` - Accept request
- `PUT /api/mentorship/:id/reject` - Reject request

**Sessions:**
- `POST /api/session/schedule` - Schedule session
- `GET /api/session` - Get user's sessions
- `PUT /api/session/:id` - Update session
- `DELETE /api/session/:id` - Cancel session

**Resources:**
- `POST /api/resource/upload` - Upload file
- `GET /api/resource/session/:id` - Get session resources
- `DELETE /api/resource/:id` - Delete resource

**Feedback:**
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/:id` - Get user feedback

**Admin:**
- `GET /api/admin/analytics` - Get system analytics
- `GET /api/admin/users/stats` - User statistics
- `GET /api/admin/mentorship/report` - Mentorship report

## 📊 Database Schema

### Core Tables

**users** - User accounts
- id, name, email, password (hashed), role, is_verified, is_active

**profiles** - User profile information
- bio, skills (JSON), company, designation, phone, location

**alumni_profiles** - Alumni-specific data
- graduation_year, industry, experience_years, specialization, is_mentor_approved

**mentorship_requests** - Mentorship workflow tracking
- student_id, alumni_id, status (pending/accepted/rejected), message, rejection_reason

**sessions** - Scheduled mentorship sessions
- request_id, student_id, alumni_id, session_date, duration, mode, status

**resources** - Session materials
- session_id, uploaded_by, file_name, file_url, file_type, file_size

**feedback** - Session feedback and ratings
- session_id, from_user_id, to_user_id, rating, professionalism, knowledge, communication, timeliness

## 🧪 Testing

### Manual Testing

1. Register as a student
2. Browse alumni profiles
3. Send mentorship requests
4. Login as alumni and accept/reject requests
5. Schedule sessions
6. Upload resources
7. Submit feedback
8. Check admin analytics

### API Testing with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@alumni.com","password":"password123","role":"student"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student1@alumni.com","password":"student123"}'

# Get alumni
curl -X GET http://localhost:5000/api/alumni \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🚀 Building for Production

### Frontend Build

```bash
cd frontend
npm run build
# Output in dist/
```

### Backend Deployment

1. Set `NODE_ENV=production` in .env
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "alumni-portal"
   ```

3. Set up reverse proxy (Nginx):
   ```nginx
   upstream backend {
     server localhost:5000;
   }
   server {
     listen 80;
     server_name yourdomain.com;
     location /api {
       proxy_pass http://backend;
     }
     location / {
       proxy_pass http://frontend;
     }
   }
   ```

## 🔒 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT-based authentication
- ✅ CORS protection
- ✅ Input validation with express-validator
- ✅ SQL injection prevention via ORM
- ✅ Protected routes with role-based access
- ✅ File upload validation
- ✅ Secure headers

## 📝 Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=alumni_portal
DB_PORT=3306
DB_DIALECT=mysql
JWT_SECRET=your_super_secret_key
JWT_EXPIRY=7d
PORT=5000
NODE_ENV=development
UPLOAD_DIR=uploads/
MAX_FILE_SIZE=5242880
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📧 Support

For issues or questions:
1. Check the detailed README in each folder
2. Review the API documentation
3. Check the console for error messages

## 📄 License

This project is open source and available under the MIT License.

---

**Version:** 1.0.0  
**Last Updated:** February 2024  
**Status:** Production Ready ✅

### Quick Start Command

```bash
# Terminal 1
cd backend && npm install && npm run dev

# Terminal 2  
cd frontend && npm install && npm run dev

# Then open http://localhost:5173
```
