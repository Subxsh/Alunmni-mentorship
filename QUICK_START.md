# ⚡ Quick Start Guide

Get the Alumni Portal running in 5 minutes!

## 📋 Prerequisites

- ✅ Node.js 14+ installed
- ✅ MySQL/PostgreSQL running
- ✅ Terminal/Command prompt

## 🚀 Quick Setup (5 Steps)

### Step 1: Backend Setup

```bash
cd backend
npm install
```

### Step 2: Configure Database

Create `.env` file in backend folder:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=alumni_portal
DB_DIALECT=mysql
JWT_SECRET=your_secret_key_here
PORT=5000
```

### Step 3: Initialize Database

```bash
mysql -u root -p < database/schema.sql
# When prompted, enter your MySQL password
```

### Step 4: Seed Sample Data

```bash
node -e "require('./database/seed')()"
```

### Step 5: Start Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

## 🔐 Test Credentials

| Role    | Email                | Password   |
|---------|----------------------|------------|
| Admin   | admin@alumni.com     | admin123   |
| Student | student1@alumni.com  | student123 |
| Alumni  | alumni1@alumni.com   | alumni123  |

## ✅ Verify Everything Works

1. Open http://localhost:5173 in browser
2. Click "Login"
3. Use credentials above
4. You should see the appropriate dashboard

## 📁 Project Structure

```
alumni-portal/
├── backend/          ← Node.js + Express + MySQL
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── database/
│   └── server.js
├── frontend/         ← Vite + React
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Change PORT in backend/.env
# Or kill process using port 5000
lsof -i :5000
kill -9 <PID>
```

### Database Connection Error
- Ensure MySQL is running
- Check credentials in `.env`
- Verify database exists: `mysql -u root alumni_portal`

### Frontend Can't Connect to API
- Ensure backend is running on port 5000
- Check VITE_API_URL in frontend
- Check CORS is enabled (default: enabled)

## 📚 Full Documentation

- [Backend README](./backend/BACKEND_README.md) - API, database, configuration
- [Frontend README](./frontend/FRONTEND_README.md) - Components, styling, deployment
- [Main README](./README.md) - Overall architecture and features

## 🎯 Next Steps

1. **Explore Features:**
   - Register as student/alumni
   - Browse alumni profiles
   - Send mentorship requests
   - Schedule sessions
   - Upload resources
   - Submit feedback

2. **Customize:**
   - Update branding/colors in `frontend/src/styles/global.css`
   - Add more profile fields in database models
   - Extend API endpoints as needed

3. **Deploy:**
   - Build frontend: `cd frontend && npm run build`
   - Deploy to Vercel/Netlify/AWS
   - Deploy backend to Heroku/Railway/AWS

## 📞 Support

- Check error messages in browser console (F12)
- Review server logs in terminal
- Refer to detailed READMEs in each folder

## ✨ Key Features

✅ Role-Based Access (Student, Alumni, Admin)  
✅ JWT Authentication  
✅ Mentorship Request Workflow  
✅ Session Scheduling  
✅ Resource Sharing  
✅ Feedback & Ratings  
✅ Admin Analytics  
✅ Responsive Design  

---

**Happy coding! 🚀**

Once everything is running, you can:
- Create new accounts
- Test all workflows
- View admin analytics
- Customize the application

For detailed information, see the README files in backend/ and frontend/ folders.
