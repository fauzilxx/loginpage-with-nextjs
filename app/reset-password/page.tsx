'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const [step, setStep] = useState<'verify-otp' | 'reset-password'>('verify-otp');
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Invalid OTP');
      } else {
        setMessage('OTP verified! Please enter your new password.');
        setStep('reset-password');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Reset failed');
      } else {
        setMessage("Password reset successful! Redirecting to login...");
        setTimeout(() => {
          router.push('/'); 
        }, 2000);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10 w-full max-w-sm md:max-w-md p-6 md:p-8 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-2">
        {step === 'verify-otp' ? 'Verify OTP' : 'Reset Password'}
      </h2>
      <p className="text-gray-300 text-center mb-6 md:mb-8 text-xs md:text-sm">
        {step === 'verify-otp' 
          ? 'Enter the OTP code sent to your email' 
          : 'Create a new password for your account'}
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500 text-red-200 rounded text-sm text-center">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-4 p-3 bg-green-500/20 border border-green-500 text-green-200 rounded text-sm text-center">
          {message}
        </div>
      )}

      {step === 'verify-otp' ? (
        <form onSubmit={handleVerifyOtp} className="space-y-4 md:space-y-6">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base"
              required
              disabled={!!initialEmail}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">OTP Code</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit code"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base tracking-widest text-center text-lg"
              required
              maxLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 bg-gradient-to-r from-pink-600 to-red-500 hover:from-pink-500 hover:to-red-400 text-white font-bold rounded-lg shadow-lg shadow-pink-500/30 transform active:scale-95 transition-all duration-200 text-sm md:text-base ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4 md:space-y-6">
            <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base"
              required
              minLength={6}
            />
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 bg-gradient-to-r from-pink-600 to-red-500 hover:from-pink-500 hover:to-red-400 text-white font-bold rounded-lg shadow-lg shadow-pink-500/30 transform active:scale-95 transition-all duration-200 text-sm md:text-base ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      )}

      <div className="mt-6 md:mt-8 text-center">
          <Link href="/" className="text-pink-400 hover:text-pink-300 text-xs md:text-sm font-medium transition-colors">
          Back to Login
          </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden font-sans p-4 sm:p-6 md:p-0">
      {/* Background Images */}
      <div className="absolute top-0 right-0 w-[20rem] h-[20rem] md:w-[40rem] md:h-[40rem] translate-x-1/3 -translate-y-1/3 opacity-60 md:opacity-80 pointer-events-none z-0">
           <Image 
              src="/circle-1.jpg" 
              alt="Decoration" 
              fill
              className="object-cover rounded-full blur-3xl animate-pulse" 
           />
      </div>
      <div className="absolute bottom-0 left-0 w-[18rem] h-[18rem] md:w-[35rem] md:h-[35rem] -translate-x-1/3 translate-y-1/3 opacity-60 md:opacity-80 pointer-events-none z-0">
           <Image 
              src="/circle-2.jpg" 
              alt="Decoration" 
              fill
              className="object-cover rounded-full blur-3xl animate-pulse delay-1000" 
           />
      </div>

       <Suspense fallback={<div className="text-white">Loading...</div>}>
         <ResetPasswordContent />
       </Suspense>
    </div>
  );
}
