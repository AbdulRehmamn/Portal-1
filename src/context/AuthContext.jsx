import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext(null);

function authErrorMessage(error) {
  const message = error?.message || String(error || 'Authentication failed.');
  if (/failed to fetch|networkerror|network request failed/i.test(message)) {
    return 'Unable to reach the authentication service. Check your internet connection, restart the portal, and try again.';
  }
  return message;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const loadProfile = async (authUser) => {
    if (!authUser) {
      setProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, role, status')
      .eq('id', authUser.id)
      .single();

    if (error) {
      throw new Error(`Unable to load your access profile: ${error.message}`);
    }

    if (data.status === 'banned') {
      await supabase.auth.signOut();
      setProfile(null);
      throw new Error('Your account has been banned. Please contact an administrator.');
    }

    setProfile(data);
    return data;
  };

  // Restore the Supabase session on first load.
  // supabase.auth.getSession() is the source of truth for route protection.
  useEffect(() => {
    const restore = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const session = data?.session;
        if (session?.user) {
          await loadProfile(session.user);
          setUser(session.user);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error(error.message);
        setUser(null);
        setProfile(null);
        setIsAuthenticated(false);
      } finally {
        setIsAuthLoading(false);
      }
    };
    restore();

    // Keep context in sync with Supabase auth changes
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      // Run profile queries after the auth callback finishes to avoid blocking
      // Supabase's internal auth state handling.
      setTimeout(async () => {
        if (session?.user) {
          try {
            await loadProfile(session.user);
            setUser(session.user);
            setIsAuthenticated(true);
          } catch (error) {
            console.error(error.message);
            setUser(null);
            setProfile(null);
            setIsAuthenticated(false);
          }
        } else {
          setUser(null);
          setProfile(null);
          setIsAuthenticated(false);
        }
      }, 0);
    });

    return () => subscription?.subscription?.unsubscribe?.();
  }, []);

  // Sign in with Supabase Auth. Throws on failure so pages can show errors.
  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.session) throw new Error('No session returned. Please confirm your email first.');
      const userProfile = await loadProfile(data.session.user);
      setUser(data.session.user);
      setIsAuthenticated(true);
      return { user: data.session.user, profile: userProfile };
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  };

  // Sign up with Supabase Auth. Returns { session } so the page can decide
  // whether to redirect (session exists) or ask the user to confirm email.
  const signup = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session?.user) {
        setUser(data.session.user);
        setIsAuthenticated(true);
      }
      return data;
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setIsAuthenticated(false);
  };

  const updateProfile = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      isAuthenticated,
      isAuthLoading,
      // Authorization comes from public.profiles, not editable user metadata.
      isAdmin: profile?.role === 'admin',
      login,
      signup,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
