import React, { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Feed from './pages/Feed';
import Students from './pages/Students';
import Skills from './pages/Skills';
import './App.css';

/* ─── Icons ─── */
const Icon = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const Icons = {
  home: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  briefcase: "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
  users: "M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
  tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z M7 7h.01",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
};

/* ─── Animated Background with Mouse Glow ─── */
const AnimatedBg = () => {
  const glowRef = useRef(null);
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (glowRef.current) {
        glowRef.current.style.left = e.clientX + 'px';
        glowRef.current.style.top = e.clientY + 'px';
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  return (
    <>
      <div className="animated-bg">
        <div className="particle" /><div className="particle" /><div className="particle" />
        <div className="particle" /><div className="particle" />
      </div>
      <div ref={glowRef} className="cursor-glow" />
    </>
  );
};

/* ─── Protected Route ─── */
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-state"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" />;
};

/* ─── Layout with Glass Sidebar ─── */
const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">Pick<span>Out</span></div>
        <nav className="sidebar-nav">
          <Link to="/feed" className={`nav-item ${location.pathname === '/feed' ? 'active' : ''}`}>
            <Icon d={Icons.briefcase} /><span>Discover</span>
          </Link>
          <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
            <Icon d={Icons.home} /><span>Dashboard</span>
          </Link>
          <Link to="/students" className={`nav-item ${location.pathname === '/students' ? 'active' : ''}`}>
            <Icon d={Icons.users} /><span>Enquiries</span>
          </Link>
          <Link to="/skills" className={`nav-item ${location.pathname === '/skills' ? 'active' : ''}`}>
            <Icon d={Icons.tag} /><span>Skills</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{initial}</div>
            <div className="user-info">
              <div className="user-name">{user?.name || 'User'}</div>
              <div className="user-email">{user?.email || ''}</div>
            </div>
          </div>
          {/* Profile links in sidebar */}
          <div className="sidebar-profile-links">
            {user?.linkedinUrl ? (
              <a href={user.linkedinUrl} target="_blank" rel="noreferrer" className="sidebar-profile-link linkedin" title="LinkedIn">
                <span className="profile-icon">in</span>
                <span>LinkedIn</span>
              </a>
            ) : null}
            {user?.githubUrl ? (
              <a href={user.githubUrl} target="_blank" rel="noreferrer" className="sidebar-profile-link github" title="GitHub">
                <span className="profile-icon">GH</span>
                <span>GitHub</span>
              </a>
            ) : null}
            {!user?.linkedinUrl && !user?.githubUrl && (
              <span className="sidebar-no-links">No profile links set</span>
            )}
          </div>
          <button className="nav-item danger" onClick={logout}>
            <Icon d={Icons.logout} /><span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="main">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AnimatedBg />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/" element={<Navigate to="/feed" />} />
          <Route path="/feed" element={<PrivateRoute><Layout><Feed /></Layout></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          <Route path="/students" element={<PrivateRoute><Layout><Students /></Layout></PrivateRoute>} />
          <Route path="/skills" element={<PrivateRoute><Layout><Skills /></Layout></PrivateRoute>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
