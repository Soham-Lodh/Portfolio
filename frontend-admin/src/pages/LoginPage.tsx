import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, LoadingSpinner } from '../components/UI.js';
import { useAdmin } from '../hooks/useAdmin.js';
import { Lock, Mail } from 'lucide-react';
import BrandLogo from '../components/BrandLogo.js';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAdmin();
  const navigate = useNavigate();

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (localStorage.getItem('adminToken')) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <main className="relative min-h-screen bg-obsidian flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo/Title */}
        <div className="text-center mb-8">
          <div className="mb-5 flex justify-center"><BrandLogo /></div>
          <h1 className="text-4xl font-bold text-pearl mb-2">Portfolio Admin</h1>
          <p className="text-silver">Secure workspace for Soham Lodh</p>
        </div>

        {/* Login Card */}
        <div className="liquid-glass rounded-lg p-8 border border-accent-red/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="admin-email" className="flex items-center gap-2 text-text-light mb-2">
                <Mail size={18} className="text-accent-red" />
                <span>Email</span>
              </label>
              <input
                id="admin-email"
                name="email"
                autoComplete="username"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-bg-deep border border-accent-red/20 rounded-lg px-4 py-2 text-text-lightest placeholder-text-light/50 focus:outline-none focus:border-accent-red transition-colors"
                placeholder="admin@example.com"
                disabled={loading}
                required
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="admin-password" className="flex items-center gap-2 text-text-light mb-2">
                <Lock size={18} className="text-accent-red" />
                <span>Password</span>
              </label>
              <input
                id="admin-password"
                name="password"
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-bg-deep border border-accent-red/20 rounded-lg px-4 py-2 text-text-lightest placeholder-text-light/50 focus:outline-none focus:border-accent-red transition-colors"
                placeholder="••••••••"
                disabled={loading}
                required
              />
            </div>

            {/* Error Alert */}
            {error && (
              <Alert type="error" message={error} />
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent-red/20 hover:bg-accent-red/30 disabled:opacity-50 text-accent-red font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner />
                  <span>Logging in...</span>
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-silver text-sm mt-6">
          © {new Date().getFullYear()} Soham Lodh. All rights reserved.
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
