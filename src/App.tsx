
import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { GuestOnly, RequireAuth } from './components/Shell';
import { ToastProvider } from './components/ui';

import Landing from './pages/Landing';
import {
  Login,
  Signup,
  ForgotPassword,
} from './pages/Auth';

import ResetPassword from './pages/ResetPassword';

import Dashboard from './pages/Dashboard';
import AdavuLibrary from './pages/AdavuLibrary';
import Practice from './pages/Practice';
import Combination from './pages/Combination';
import Songs from './pages/Songs';
import SongDetail from './pages/SongDetail';
import Profile from './pages/Profile';

import { supabase } from './lib/supabase';
import { restoreUserSession } from './lib/store';

import { checkAdminAccess } from './lib/importSongs';
import { testSupabaseConnection } from './lib/testSupabase';

export default function App() {
  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        await restoreUserSession();

        if (!active) return;

        const { data } = await supabase.auth.getSession();

        if (data.session) {
          const result = await checkAdminAccess();
          console.log('ADMIN ACCESS:', result.message);
        } else {
          console.log('AUTH: No active session.');
        }
      } catch (error) {
        console.error('AUTH INITIALIZATION ERROR:', error);
      }
    }

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('AUTH EVENT:', event);

      Promise.resolve().then(async () => {
        if (!active) return;

        try {
          await restoreUserSession();

          if (!active) return;

          if (
            session &&
            ['SIGNED_IN', 'TOKEN_REFRESHED', 'USER_UPDATED'].includes(event)
          ) {
            const result = await checkAdminAccess();
            console.log('ADMIN ACCESS:', result.message);
          }

          if (event === 'SIGNED_OUT') {
            console.log('AUTH: User logged out.');
          }
        } catch (error) {
          console.error('AUTH EVENT ERROR:', error);
        }
      });
    });

    testSupabaseConnection();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          {/* Public routes */}

          <Route
            path="/"
            element={
              <GuestOnly>
                <Landing />
              </GuestOnly>
            }
          />

          <Route
            path="/login"
            element={
              <GuestOnly>
                <Login />
              </GuestOnly>
            }
          />

          <Route
            path="/signup"
            element={
              <GuestOnly>
                <Signup />
              </GuestOnly>
            }
          />

          {/* Password recovery routes */}

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />

          {/* Protected routes */}

          <Route element={<RequireAuth />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/adavu" element={<AdavuLibrary />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/combination" element={<Combination />} />
            <Route path="/songs" element={<Songs />} />
            <Route path="/songs/:id" element={<SongDetail />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Unknown routes */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
