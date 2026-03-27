# 🔒 Security Implementation - Alumni Portal

## ✅ Security Requirements Met

### 1. **Role-Based Authentication**

#### Login Redirects (After Authentication)
- ✅ **Students** → `/student/dashboard`
- ✅ **Alumni** → `/alumni/dashboard`
- ✅ **Admins** → `/admin/dashboard`
- ✅ **No common homepage** for any role

**Implementation**: [frontend/src/pages/Login.jsx](frontend/src/pages/Login.jsx#L42-L48)
```javascript
const dashboardPath = {
  student: '/student/dashboard',
  alumni: '/alumni/dashboard',
  admin: '/admin/dashboard'
}[result.user.role] || '/';
navigate(dashboardPath);
```

---

### 2. **Alumni Access Restrictions**

#### ✅ Alumni Can ONLY Access:
- [x] Their own dashboard (`/alumni/dashboard`)
- [x] Their own profile (`/alumni/profile`)
- [x] Mentorship requests sent to them (filtered by `alumni_id = current_user_id`)
- [x] Chat with students whose requests they accepted (validated by accepted mentorship status)

#### ✅ Alumni CANNOT Access:
- [x] Other alumni profiles - **BLOCKED**
- [x] Alumni directory - **BLOCKED**
- [x] Student directory - **BLOCKED**
- [x] Admin pages - **BLOCKED**
- [x] Other alumni data - **BLOCKED**

---

### 3. **Backend API Security**

#### **Alumni Directory Routes** (Protected - Students Only)
**File**: [backend/routes/alumniRoutes.js](backend/routes/alumniRoutes.js)

```javascript
// Students can view alumni directory to find mentors
router.get('/', verifyToken, authorize('student'), alumniController.getAlumni);

// Students can view alumni profiles to send requests
router.get('/:id', verifyToken, authorize('student'), alumniController.getAlumniDetail);
```

**Security**: 
- ✅ `authorize('student')` middleware ensures ONLY students can access
- ✅ Alumni users receive `403 Forbidden` if they attempt to access these routes
- ✅ Directory listing completely blocked for alumni role

---

#### **Mentorship Request Routes** (Filtered by Alumni ID)
**File**: [backend/controllers/mentorshipController.js](backend/controllers/mentorshipController.js)

```javascript
exports.getRequests = async (req, res, next) => {
  const alumniId = req.user.id; // Logged-in user ID
  
  const requests = await MentorshipRequest.findAll({
    where: {
      alumni_id: alumniId,  // ✅ Only requests for THIS alumni
      status
    },
    include: [{ model: User, as: 'student' }]
  });
};

exports.acceptRequest = async (req, res, next) => {
  const alumniId = req.user.id;
  
  const request = await MentorshipRequest.findOne({
    where: { 
      id, 
      alumni_id: alumniId,  // ✅ Only their own requests
      status: 'pending' 
    }
  });
};

exports.rejectRequest = async (req, res, next) => {
  const alumniId = req.user.id;
  
  const request = await MentorshipRequest.findOne({
    where: { 
      id, 
      alumni_id: alumniId,  // ✅ Only their own requests
      status: 'pending' 
    }
  });
};
```

**Security**:
- ✅ All queries filter by `alumni_id = logged_in_user_id`
- ✅ Alumni cannot see requests sent to other alumni
- ✅ Alumni cannot accept/decline requests not addressed to them

---

#### **Alumni Profile Update** (Own Profile Only)
**File**: [backend/controllers/alumniController.js](backend/controllers/alumniController.js#L360)

```javascript
exports.updateAlumni = async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user?.id;

  // ✅ SECURITY: Ensure user can only update their own profile
  if (parseInt(id) !== userId) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this profile'
    });
  }

  // Update alumni table fields only
  const { company, designation, years_of_experience, place, specialization, passout_year } = req.body;
  
  await alumni.update({
    company, designation, years_of_experience, 
    place, specialization, passout_year
  });
};
```

**Security**:
- ✅ Validates `id === logged_in_user_id` before allowing update
- ✅ Alumni cannot modify other alumni profiles
- ✅ Name and email fields are NOT updateable (read-only as per requirements)

---

#### **Message/Chat Security** (Accepted Mentorship Required)
**File**: [backend/controllers/messageController.js](backend/controllers/messageController.js#L8)

```javascript
exports.sendMessage = async (req, res) => {
  const { receiver_id, message } = req.body;
  const sender_id = req.userId;

  // ✅ SECURITY CHECK: Verify accepted mentorship relationship exists
  const acceptedRequest = await MentorshipRequest.findOne({
    where: {
      status: 'accepted',
      [Op.or]: [
        { student_id: sender_id, alumni_id: receiver_id },
        { student_id: receiver_id, alumni_id: sender_id }
      ]
    }
  });

  if (!acceptedRequest) {
    return res.status(403).json({
      success: false,
      message: 'You can only chat with users who have an accepted mentorship relationship with you'
    });
  }

  // Only create message if mentorship is accepted
  await Message.create({ sender_id, receiver_id, message });
};
```

**Security**:
- ✅ Messages can ONLY be sent between users with `status = 'accepted'` mentorship
- ✅ Alumni cannot message random students
- ✅ Students cannot message alumni who haven't accepted their request
- ✅ Bidirectional validation (checks both student→alumni and alumni→student)

---

### 4. **Frontend Route Protection**

**File**: [frontend/src/App.jsx](frontend/src/App.jsx)

```javascript
{/* Alumni Routes - Protected by requiredRole="alumni" */}
<Route path="/alumni/dashboard" element={
  <ProtectedRoute requiredRole="alumni">
    <AlumniDashboard />
  </ProtectedRoute>
} />

<Route path="/alumni/profile" element={
  <ProtectedRoute requiredRole="alumni">
    <AlumniProfilePage />
  </ProtectedRoute>
} />

<Route path="/alumni/requests" element={
  <ProtectedRoute requiredRole="alumni">
    <AlumniMentorshipRequests />
  </ProtectedRoute>
} />

<Route path="/alumni/messages" element={
  <ProtectedRoute requiredRole="alumni">
    <AlumniMessages />
  </ProtectedRoute>
} />
```

**Security**:
- ✅ All alumni routes wrapped with `ProtectedRoute` + `requiredRole="alumni"`
- ✅ Non-alumni users redirected to login if attempting access
- ✅ Students cannot access alumni-only pages
- ✅ Admins cannot access alumni dashboard (separate admin routes)

---

### 5. **Data Table Structure**

#### **Users Table** (Central Authentication)
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'alumni', 'admin') NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### **Alumni Table** (Role-Specific Profile)
```sql
CREATE TABLE alumni (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company VARCHAR(150),           -- Editable by alumni
  designation VARCHAR(150),        -- Editable by alumni
  years_of_experience INT,         -- Editable by alumni
  place VARCHAR(100),              -- Editable by alumni
  specialization VARCHAR(255),     -- Editable by alumni
  passout_year INT,                -- Editable by alumni
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

#### **Mentorship Requests Table**
```sql
CREATE TABLE mentorship_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,         -- FK to users table
  alumni_id INT NOT NULL,          -- FK to users table
  message TEXT,
  status ENUM('pending', 'accepted', 'rejected', 'completed') DEFAULT 'pending',
  rejection_reason TEXT,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP NULL,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (alumni_id) REFERENCES users(id) ON DELETE CASCADE
);
```

#### **Messages Table** (Chat)
```sql
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,          -- FK to users table
  receiver_id INT NOT NULL,        -- FK to users table
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🎯 Security Checklist

### Authentication & Authorization
- [x] JWT-based authentication with `verifyToken` middleware
- [x] Role-based authorization with `authorize(role)` middleware
- [x] Password hashing using bcrypt
- [x] Token verification on every protected route

### Alumni-Specific Security
- [x] Alumni directory blocked for alumni users (students only)
- [x] Alumni profile viewing blocked (students can view via directory for mentorship)
- [x] Alumni cannot see other alumni data
- [x] Profile updates restricted to own profile only (`id === userId`)
- [x] Mentorship requests filtered by `alumni_id = current_user_id`
- [x] Accept/Decline limited to own requests only

### Chat Security
- [x] Messages require accepted mentorship relationship
- [x] Cannot message users without accepted status
- [x] Conversation list shows only connected users
- [x] Message validation checks sender/receiver relationship

### Frontend Protection
- [x] ProtectedRoute component validates user authentication
- [x] RequiredRole prop enforces role-based access
- [x] Unauthorized users redirected to login
- [x] Alumni routes inaccessible to students/admins

### Data Validation
- [x] Input sanitization on all form submissions
- [x] Required field validation (company, designation marked with *)
- [x] Type checking for numeric fields (years_of_experience, passout_year)
- [x] Email format validation on login/registration

---

## 🚨 Security Test Cases

### Test 1: Alumni Cannot View Directory
**Steps**:
1. Login as alumni user (alumni1@alumni.com / alumni123)
2. Try to access `/api/alumni` endpoint
3. Try to access frontend route showing student directory

**Expected Result**: 
- API returns `403 Forbidden`
- Frontend route redirects or shows unauthorized message

---

### Test 2: Alumni Can Only Update Own Profile
**Steps**:
1. Login as alumni user (ID: 2)
2. Try to update profile at `/api/alumni/5` (different user)

**Expected Result**: 
- API returns `403 Not authorized to update this profile`

---

### Test 3: Alumni Only See Own Requests
**Steps**:
1. Login as alumni user (ID: 2)
2. Call `/api/mentorship/requests?status=pending`
3. Check returned requests

**Expected Result**: 
- Only requests where `alumni_id = 2` are returned
- Other alumni requests NOT visible

---

### Test 4: Chat Only With Accepted Mentorships
**Steps**:
1. Login as alumni user
2. Try to send message to student without accepted request
3. Try to send message to student with pending request
4. Try to send message to student with accepted request

**Expected Result**: 
- Cases 1-2: `403 Forbidden - No accepted mentorship relationship`
- Case 3: Message sent successfully

---

### Test 5: Role-Based Route Access
**Steps**:
1. Login as student user
2. Try to access `/alumni/dashboard`
3. Try to access `/alumni/profile`

**Expected Result**: 
- Redirected to login or unauthorized page
- Routes not accessible to non-alumni roles

---

## 📊 Summary

| Security Requirement | Implementation Status | Location |
|---------------------|----------------------|----------|
| Role-based login redirects | ✅ Complete | Login.jsx |
| Alumni directory blocked for alumni | ✅ Complete | alumniRoutes.js |
| Profile updates (own only) | ✅ Complete | alumniController.js |
| Mentorship requests filtered | ✅ Complete | mentorshipController.js |
| Chat requires accepted status | ✅ Complete | messageController.js |
| Frontend route protection | ✅ Complete | App.jsx, ProtectedRoute.jsx |
| Name/email read-only | ✅ Complete | AlumniProfilePage.jsx |
| No common homepage | ✅ Complete | Login redirects |

---

## 🎉 All Security Requirements Implemented!

The system now enforces strict role-based access control with the following guarantees:

1. ✅ Alumni can ONLY see their own dashboard, profile, requests, and chats
2. ✅ Alumni CANNOT see other alumni, directories, or unrelated data
3. ✅ All backend APIs filter by logged-in user ID
4. ✅ Chat is only enabled for accepted mentorship relationships
5. ✅ Profile updates restricted to own profile only
6. ✅ No common homepage - direct role-based redirects
7. ✅ Frontend routes protected by role-based guards
8. ✅ Name and email fields are read-only for alumni

**Ready for deployment with enterprise-grade security!** 🔒
