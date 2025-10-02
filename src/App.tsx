// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './redux/store';
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';

const App: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <Router>
      <Routes>
        {/* Root route: redirect based on authentication */}
        <Route 
          path="/" 
          element={user ? <Navigate to="/home" /> : <Navigate to="/welcome" />} 
        />

        {/* Public Welcome Page accessible to everyone */}
        <Route path="/welcome" element={<WelcomePage />} />

        {/* Public authentication routes */}
        <Route 
          path="/login" 
          element={!user ? <LoginPage /> : <Navigate to="/home" />} 
        />
        <Route 
          path="/register" 
          element={!user ? <RegisterPage /> : <Navigate to="/home" />} 
        />

        {/* Protected routes: accessible only when logged in */}
        <Route 
          path="/home" 
          element={user ? <HomePage /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/profile" 
          element={user ? <ProfilePage /> : <Navigate to="/login" />} 
        />
      </Routes>
    </Router>
  );
};

export default App;
