import React from 'react';
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import SignUp from '../features/auth/SignUp';
import SignIn from '../features/auth/SignIn';
import ForgotPassword from '../features/auth/ForgotPassword';
import Welcome from '../features/auth/Welcome';
import { useAppSelector } from '../store/hooks';

/**
 * AppRouter is used inside the Sidebar (and in dev mode via main.tsx).
 * MemoryRouter is used because this runs inside a Chrome content script
 * where there is no real URL bar to interact with (unlike BrowserRouter).
 */
const AppRouter: React.FC = () => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  return (
    <MemoryRouter initialEntries={isAuthenticated ? ['/welcome'] : ['/sign-up']}>
      <Routes>
        {/* Public routes */}
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected route – redirect to signup if not authenticated */}
        <Route
          path="/welcome"
          element={isAuthenticated ? <Welcome /> : <Navigate to="/signup" replace />}
        />

        {/* Default catch-all: go to welcome if logged in, else signup */}
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/welcome' : '/signup'} replace />}
        />
      </Routes>
    </MemoryRouter>
  );
};

export default AppRouter;
