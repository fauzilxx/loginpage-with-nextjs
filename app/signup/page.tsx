'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Signup failed');
      } else {
        alert('Account created successfully! Please login.');
        router.push('/'); // Redirect to login page (which is home)
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-sm md:max-w-md p-6 md:p-8 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-2">Sign Up</h2>
        <p className="text-gray-300 text-center mb-6 md:mb-8 text-xs md:text-sm">Create Your Account to Get Started</p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500 text-red-200 rounded text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your Name"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base"
              required
            />
          </div>

          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="user@example.com"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base"
              required
            />
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium ml-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors backdrop-blur-sm text-sm md:text-base"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 bg-gradient-to-r from-pink-600 to-red-500 hover:from-pink-500 hover:to-red-400 text-white font-bold rounded-lg shadow-lg shadow-pink-500/30 transform active:scale-95 transition-all duration-200 text-sm md:text-base ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? 'Wait...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 md:mt-8 text-center text-xs md:text-sm text-gray-400">
          Already have an account?{' '}
          <Link href="/" className="text-pink-500 hover:text-pink-400 font-medium transition-colors">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
