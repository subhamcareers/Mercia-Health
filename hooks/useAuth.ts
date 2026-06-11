import { Session } from '@supabase/supabase-js';
import { makeRedirectUri } from 'expo-auth-session';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';

// This tells the browser to safely close once it redirects back to your app
WebBrowser.maybeCompleteAuthSession();

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for state changes (e.g., user logs in or out)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    // 1. Create a safe, native redirect URL using your app.json scheme
    const redirectUrl = makeRedirectUri();

    // 2. Ask Supabase to generate the Google Login URL (but DON'T try to open it automatically)
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true, // <-- CRITICAL: Stops the silent crash on Android
      },
    });
    
    if (error) {
      console.error("Login failed:", error.message);
      return;
    }

    // 3. Open the secure in-app browser for the user to log in
    if (data?.url) {
      const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
      
      // If successful, the Supabase listener in the useEffect automatically catches the session!
      if (res.type === 'success') {
        console.log("Successfully logged in!");
      }
    }
  };

  const signOut = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await supabase.auth.signOut();
  };

  return { session, loading, signInWithGoogle, signOut };
}