
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useMemo,
    type ReactNode,
  } from 'react';
  
  import type {
    AuthChangeEvent,
    Session,
    User,
  } from '@supabase/supabase-js';
  
  import { supabase } from '../lib/supabase';
  
  // ==========================================
  // 1. AUTH CONTEXT TYPE
  // ==========================================
  
  interface AuthContextType {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    signOut: () => Promise<void>;
  }
  
  // ==========================================
  // 2. CREATE CONTEXT
  // ==========================================
  
  const AuthContext = createContext<AuthContextType | undefined>(
    undefined
  );
  
  // ==========================================
  // 3. AUTH PROVIDER
  // ==========================================
  
  interface AuthProviderProps {
    children: ReactNode;
  }
  
  export function AuthProvider({ children }: AuthProviderProps) {
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);
  
    // ==========================================
    // 3.1 RESTORE SESSION AND LISTEN TO AUTH
    // ==========================================
  
    useEffect(() => {
      let mounted = true;
  
      // Listen for login, logout, and session changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(
        (
          _event: AuthChangeEvent,
          currentSession: Session | null
        ) => {
          if (!mounted) return;
  
          setSession(currentSession);
          setIsLoading(false);
        }
      );
  
      // Restore existing session when application starts
      const restoreSession = async () => {
        try {
          const { data, error } = await supabase.auth.getSession();
  
          if (error) {
            throw error;
          }
  
          if (mounted) {
            setSession(data.session);
          }
        } catch (error) {
          console.error(
            '[AUTH] Session restoration error:',
            error
          );
  
          if (mounted) {
            setSession(null);
          }
        } finally {
          if (mounted) {
            setIsLoading(false);
          }
        }
      };
  
      void restoreSession();
  
      // Cleanup subscription
      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }, []);
  
    // ==========================================
    // 3.2 SIGN OUT
    // ==========================================
  
    const signOut = useCallback(async () => {
      try {
        const { error } = await supabase.auth.signOut();
  
        if (error) {
          throw error;
        }
  
        setSession(null);
  
        console.log('[AUTH] Sign out successful');
      } catch (error) {
        console.error('[AUTH] Sign out error:', error);
        throw error;
      }
    }, []);
  
    // ==========================================
    // 3.3 CONTEXT VALUE
    // ==========================================
  
    const value = useMemo<AuthContextType>(
      () => ({
        user: session?.user ?? null,
        session,
        isLoading,
        signOut,
      }),
      [session, isLoading, signOut]
    );
  
    // ==========================================
    // 3.4 PROVIDER
    // ==========================================
  
    return (
      <AuthContext.Provider value={value}>
        {children}
      </AuthContext.Provider>
    );
  }
  
  // ==========================================
  // 4. CUSTOM AUTH HOOK
  // ==========================================
  
  export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
  
    if (context === undefined) {
      throw new Error(
        'useAuth must be used within an AuthProvider!'
      );
    }
  
    return context;
  }
  