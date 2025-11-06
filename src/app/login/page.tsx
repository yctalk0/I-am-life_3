
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Mail, Phone } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getOrCreateUserProfile } from '@/lib/user';

const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93z" />
    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const LoginPage: React.FC = () => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();

    try {
      // Try popup login
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        console.warn('🔕 User closed the popup.');
        setGoogleLoading(false);
        return;
      }

      if (error.code === 'auth/popup-blocked') {
        console.warn('🔒 Popup blocked. Redirecting...');
        await signInWithRedirect(auth, provider);
        return;
      }
      
      if (error.code === 'auth/internal-error') {
        setError('Google Sign-In failed. This can happen if the app\'s SHA-1 fingerprint is not configured in your Firebase project. Please check your Firebase console settings.');
      } else {
        setError(`Google Sign-In failed: ${error?.message || "Unknown error"}`);
      }

      // Other unexpected errors
      console.error("🔥 Google Sign-In Failed:", {
        code: error.code,
        message: error.message,
        email: error.customData?.email,
        credential: GoogleAuthProvider.credentialFromError(error),
        fullError: error,
      });
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    const checkRedirectResult = async () => {
      try {
        setGoogleLoading(true);
        const result = await getRedirectResult(auth);
        if (result?.user) {
          await getOrCreateUserProfile(result.user);
          console.log("✅ Redirect login successful:", result.user);
        }
      } catch (error: any) {
        console.error("❌ Error getting redirect result:", error);
        setError(`Redirect login failed: ${error?.message || "Unknown error"}`);
      } finally {
        setGoogleLoading(false);
      }
    };

    checkRedirectResult();
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  if (authLoading || googleLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Signing in...</span>
        </div>
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img src="/notification-logo.png" alt="App Logo" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-slate-400">Choose your login method</p>
        </div>

        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

        <div className="space-y-4">
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

          <button
            onClick={() => router.push('/login/phone')}
            className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
          >
            <Phone size={18} />
            Continue with Phone Number
          </button>

          <button
            onClick={() => router.push('/login/email')}
            className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
          >
            <Mail size={18} />
            Continue with Email
          </button>
        </div>

        <div className="text-center mt-6 text-sm text-slate-500">
          By continuing, you agree to our <a href="#" className="underline">Terms of Service</a>.
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
