# 🏗️ DATABASE ARCHITECTURE - QUICK REFERENCE

## 📊 New Table Structure

```
┌─────────────────────────────────────────────────────────────┐
│                         USERS TABLE                          │
│  (Authentication & System Level)                             │
├──────────────┬────────────────────────────────────┬─────────┤
│ id (PK)      │ name                               │ email   │
│ password     │ role (student/alumni/admin)        │ ...     │
└──────────────┴────────────────────────────────────┴─────────┘
        │
        ├──────────────────┬──────────────────┬──────────────────┐
        │                  │                  │                  │
        ▼                  ▼                  ▼                  ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌─────────────┐
│   STUDENTS   │   │    ALUMNI    │   │    ADMINS    │   │  (legacy)   │
│              │   │              │   │              │   │  profiles   │
├──────────────┤   ├──────────────┤   ├──────────────┤   │  alumni_... │
│ user_id (FK) │   │ user_id (FK) │   │ user_id (FK) │   └─────────────┘
│ department   │   │ company      │   │ admin_role   │
│ phone        │   │ designation  │   └──────────────┘
│ area_of_...  │   │ years_of_exp │
│ specializat..│   │ place        │
│ passout_year │   │ specializat..│
│ linkedin     │   │ passout_year │
│ resume       │   └──────────────┘
└──────────────┘
```

---

## 🔗 Relationships

### **One-to-One (1:1)**
- `users.id` → `students.user_id` (UNIQUE)
- `users.id` → `alumni.user_id` (UNIQUE)
- `users.id` → `admins.user_id` (UNIQUE)

### **Cascade Delete**
When a user is deleted → corresponding student/alumni/admin record is automatically deleted

---

## 🗂️ Complete Table Schema

### **1. USERS** (Authentication)
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  role ENUM('student','alumni','admin'),
  is_verified BOOLEAN DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **2. STUDENTS** (Student Profiles)
```sql
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE,
  department VARCHAR(100),
  phone VARCHAR(20),
  area_of_interest VARCHAR(255),
  specialization VARCHAR(255),
  passout_year INT,
  linkedin VARCHAR(255),
  resume VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### **3. ALUMNI** (Alumni Profiles)
```sql
CREATE TABLE alumni (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE,
  company VARCHAR(150),
  designation VARCHAR(150),
  years_of_experience INT DEFAULT 0,
  place VARCHAR(100),
  specialization VARCHAR(255),
  passout_year INT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### **4. ADMINS** (Admin Profiles)
```sql
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE,
  admin_role VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### **5. MENTORSHIP_REQUESTS** (Unchanged)
```sql
CREATE TABLE mentorship_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,  -- FK to users.id
  alumni_id INT,   -- FK to users.id
  status ENUM('pending', 'accepted', 'rejected', 'completed'),
  message TEXT,
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (alumni_id) REFERENCES users(id)
);
```

---

## 📋 Common Queries

### **Get all alumni with user details:**
```sql
SELECT 
  u.name,
  u.email,
  a.company,
  a.designation,
  a.years_of_experience,
  a.place,
  a.specialization,
  a.passout_year
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1;
```

### **Get student profile:**
```sql
SELECT 
  u.*,
  s.department,
  s.area_of_interest,
  s.specialization,
  s.passout_year
FROM students s
JOIN users u ON s.user_id = u.id
WHERE s.user_id = ?;
```

### **Insert new alumni:**
```sql
-- 1. Create user
INSERT INTO users (name, email, password, role) 
VALUES ('John Doe', 'john@alumni.com', 'hashed_pwd', 'alumni');

-- 2. Create alumni profile
INSERT INTO alumni (user_id, company, designation, years_of_experience, place, specialization, passout_year)
VALUES (LAST_INSERT_ID(), 'Google', 'Engineer', 5, 'NYC', 'Web Dev', 2019);
```

---

## 🎯 API Response Format

### **GET `/api/alumni` → Alumni Directory**
```json
[
  {
    "id": 1,
    "user_id": 2,
    "name": "John Doe",
    "email": "john@alumni.com",
    "company": "Google",
    "designation": "Senior Engineer",
    "years_of_experience": 5,
    "place": "New York",
    "specialization": "Full Stack Development",
    "passout_year": 2019
  }
]
```

---

## 📁 File Structure

```
backend/
├── models/
│   ├── User.js               (unchanged)
│   ├── Student.js            ✨ NEW
│   ├── Alumni.js             ✏️ UPDATED (added user_id FK)
│   ├── Admin.js              ✨ NEW
│   └── index.js              ✏️ UPDATED (new associations)
├── controllers/
│   └── alumniController.js   ✏️ UPDATED (new query logic)
└── database/
    ├── schema.sql            ✏️ UPDATED (new tables)
    └── queries.sql           ✨ NEW (query examples)

frontend/
└── src/
    └── pages/
        └── StudentAlumniPage.jsx  ✏️ UPDATED (field names)
```

---

## ✅ Migration Checklist

- [ ] Backup current database
- [ ] Run new schema (or ALTER TABLE commands)
- [ ] Migrate existing data to new tables
- [ ] Verify data integrity
- [ ] Test API endpoints
- [ ] Test frontend alumni directory
- [ ] Update production database

---

## 🚀 Quick Start Commands

```bash
# 1. Test Backend
cd backend
node -e "require('./models'); console.log('✓ Models loaded');"

# 2. Test Frontend
cd frontend
npm run build

# 3. Run Servers
cd backend && npm start     # Terminal 1
cd frontend && npm run dev  # Terminal 2

# 4. Test API
curl http://localhost:5000/api/alumni
```

---

## 📞 Field Name Mapping

| Old Field          | New Field             |
|--------------------|-----------------------|
| `experience`       | `years_of_experience` |
| `passoutYear`      | `passout_year`        |
| N/A (in name/email)| `user_id` (FK)        |

---

**Complete Architecture Redesign ✅**
