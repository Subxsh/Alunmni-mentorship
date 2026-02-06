# 🎓 Alumni Portal - Frontend Setup Guide

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Backend API running on `http://localhost:5000`

## 🚀 Installation & Setup

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Configure Environment (Optional)

Create a `.env` file if you need custom API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📚 Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## 🌐 API Configuration

API base URL is configured in `src/api/axiosConfig.js`:

```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
```

### Axios Interceptors

- **Request:** Automatically adds JWT token to all requests
- **Response:** Redirects to login if token expires (401/403)

## 🗂️ Project Structure

```
src/
├── api/
│   ├── axiosConfig.js      # Axios instance with interceptors
│   └── apiService.js       # All API call functions
├── components/             # Reusable React components
├── context/
│   └── AuthContext.jsx     # Global authentication state
├── pages/
│   ├── Home.jsx            # Landing page
│   ├── Register.jsx        # Registration form
│   ├── Login.jsx           # Login form
│   ├── StudentDashboard.jsx
│   ├── AlumniDashboard.jsx
│   ├── AdminDashboard.jsx
│   ├── Profile.jsx         # Edit profile
│   ├── AlumniList.jsx      # Browse alumni
│   └── Logout.jsx
├── routes/
│   └── ProtectedRoute.jsx  # Route protection HOC
├── styles/
│   └── global.css          # Global styles & utilities
├── utils/
│   └── helpers.js          # Utility functions
├── App.jsx                 # Main app component
└── main.jsx                # Entry point
```

## 🔐 Authentication Flow

1. **Register** → Create account with role (student/alumni)
2. **Login** → Get JWT token
3. **Store** → Token saved in localStorage
4. **Request** → Token auto-added to all API requests
5. **Protected Routes** → Only accessible if authenticated
6. **Logout** → Token removed, redirect to home

## 🎨 Styling

- **No CSS frameworks** - Clean vanilla CSS with CSS custom properties
- **Color variables** defined in `:root`
- **Responsive grid system** with `grid-2` and `grid-3` classes
- **Component classes** like `.btn`, `.card`, `.alert`, `.badge`

### Global CSS Variables

```css
--primary: #3b82f6
--secondary: #10b981
--danger: #ef4444
--warning: #f59e0b
--success: #10b981
--spacing-md: 1rem
--spacing-lg: 1.5rem
--font-size-lg: 1.125rem
```

## 🚀 Deployment

### Production Build

```bash
npm run build
```

Output goes to `dist/` folder

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Environment for Production

Update `vite.config.js` to point to production API:

```javascript
proxy: {
  '/api': {
    target: 'https://your-production-api.com',
    changeOrigin: true
  }
}
```

## 🛠️ Common Tasks

### Add a New Page

1. Create file in `src/pages/NewPage.jsx`
2. Add route in `src/App.jsx`
3. Wrap with `<ProtectedRoute>` if needed

### Add a New API Call

Add to `src/api/apiService.js`:

```javascript
export const newAPI = {
  getMethod: (id) => axiosInstance.get(`/endpoint/${id}`),
  postMethod: (data) => axiosInstance.post('/endpoint', data)
};
```

### Use Authentication

```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, token, login, logout, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) return <div>Please login</div>;
  return <div>Welcome {user.name}!</div>;
}
```

### Call API

```javascript
import { alumniAPI } from '../api/apiService';

const [alumni, setAlumni] = useState([]);

useEffect(() => {
  alumniAPI.getAlumni({ page: 1, limit: 10 })
    .then(res => setAlumni(res.data.data))
    .catch(err => console.error(err));
}, []);
```

## 🐛 Troubleshooting

### API Connection Error

- Ensure backend is running on `http://localhost:5000`
- Check VITE_API_URL in `.env`
- Check browser console for CORS errors

### Token Not Persisting

- Check localStorage is enabled
- Check token key in AuthContext: `localStorage.getItem('token')`

### Styles Not Loading

- Check `src/styles/global.css` is imported in `src/main.jsx`
- Clear browser cache and restart dev server

### Protected Route Issues

- Ensure user is logged in
- Check user role matches required role
- Check `useAuth()` returns correct data

## 📦 Dependencies

- **react** - UI library
- **react-dom** - DOM rendering
- **react-router-dom** - Routing
- **axios** - HTTP client
- **lucide-react** - Icons
- **vite** - Build tool

Install new dependency:

```bash
npm install package-name
```

## 📝 Component Example

```jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { alumniAPI } from '../api/apiService';

export default function AlumniComponent() {
  const { user } = useAuth();
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlumni();
  }, []);

  const fetchAlumni = async () => {
    try {
      const res = await alumniAPI.getAlumni({ limit: 10 });
      setAlumni(res.data.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <h1>Alumni List</h1>
      <div className="grid-3">
        {alumni.map(alum => (
          <div key={alum.id} className="card">
            <h3>{alum.name}</h3>
            <p>{alum.Profile?.company}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## 🔗 Useful Links

- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
- [React Router Documentation](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)

## 📧 Support

For issues:
1. Check console errors (F12)
2. Verify backend is running
3. Check API response in Network tab
4. Review error messages carefully

---

**Version**: 1.0.0  
**Last Updated**: February 2024  
**Status**: Ready for Development ✅
