'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { ADMIN_USERNAME_MAP } from '@/lib/defaults';
import { BrandLogo } from '../BrandLogo';

export function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUser = username.trim().toLowerCase();
    if (!trimmedUser || !password) {
      setError('Please enter your username and password.');
      return;
    }

    const mappedEmail =
      ADMIN_USERNAME_MAP[trimmedUser] ||
      (trimmedUser.includes('@') ? trimmedUser : `${trimmedUser}@example.com`);

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, mappedEmail, password);
      setPassword('');
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Incorrect username or password.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a few minutes and try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Email/Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method.',
        );
      } else {
        setError('Could not sign in right now. Please check your credentials and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F7F8FA] dark:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7]">
      <div className="w-full max-w-[440px] space-y-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <BrandLogo size="xl" priority />
          <div className="space-y-1">
            <h1 className="font-heading text-[24px] font-semibold tracking-[-0.02em]">
              Admin Portal
            </h1>
            <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
              Sign in with your workshop account.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6"
        >
          <div className="space-y-2">
            <label
              htmlFor="admin-username"
              className="block text-[15px] font-medium"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="admin-password"
              className="block text-[15px] font-medium"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-[14px] font-medium text-[#B91C1C] dark:text-[#F87171]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" strokeWidth={1.75} />
                <span>Sign in</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
