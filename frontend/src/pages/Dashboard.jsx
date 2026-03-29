import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Dashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [using, setUsing] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await api.get('/coupons/dashboard');
      setStats(res.data);
      updateUser({
        id: user?.id,
        email: res.data.email,
        totalCoupons: res.data.totalCoupons,
        couponsRemaining: res.data.couponsRemaining,
        couponsUsed: res.data.couponsUsed,
      });
    } catch {
      setMessage({ text: 'Failed to load dashboard.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleUseCoupon = async () => {
    setUsing(true);
    setMessage({ text: '', type: '' });

    try {
      const res = await api.post('/coupons/use-coupon');
      setStats((prev) => ({
        ...prev,
        couponsRemaining: res.data.couponsRemaining,
        couponsUsed: res.data.couponsUsed,
      }));
      updateUser({
        ...user,
        couponsRemaining: res.data.couponsRemaining,
        couponsUsed: res.data.couponsUsed,
      });
      setMessage({ text: res.data.message, type: 'success' });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to use coupon.', type: 'error' });
    } finally {
      setUsing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Progress ring calculation
  const getProgress = () => {
    if (!stats) return 0;
    return ((stats.totalCoupons - stats.couponsRemaining) / stats.totalCoupons) * 100;
  };

  const circumference = 2 * Math.PI * 54;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-surface-200/50 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-surface-100">C30</h1>
              <p className="text-xs text-surface-200/40">{stats?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-sm font-medium text-surface-200/60 hover:text-surface-100 bg-surface-800/50 hover:bg-surface-700/50 border border-surface-700/30 hover:border-surface-700/50 transition-all duration-200 cursor-pointer"
          >
            Sign out
          </button>
        </div>

        {/* Message */}
        {message.text && (
          <div
            className={`animate-slide-down mb-6 p-3 rounded-xl text-sm flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-accent-500/10 border border-accent-500/20 text-accent-400'
                : 'bg-danger-500/10 border border-danger-500/20 text-danger-400'
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              {message.type === 'success' ? (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              )}
            </svg>
            <span>{message.text}</span>
          </div>
        )}

        {/* Progress Ring + Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* Circular Progress */}
          <div className="glass-card p-8 flex flex-col items-center justify-center animate-fade-in-up md:row-span-2">
            <div className="relative w-36 h-36 mb-4">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                {/* Background ring */}
                <circle cx="60" cy="60" r="54" strokeWidth="8" fill="none" stroke="rgba(99,102,241,0.1)" />
                {/* Progress ring */}
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  strokeWidth="8"
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - (circumference * getProgress()) / 100}
                  className="transition-all duration-700 ease-out"
                />
                <defs>
                  <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-surface-100">{stats?.couponsRemaining}</span>
                <span className="text-xs text-surface-200/40 mt-0.5">remaining</span>
              </div>
            </div>
            <p className="text-sm text-surface-200/50">
              of <span className="font-semibold text-surface-200/80">{stats?.totalCoupons}</span> total coupons
            </p>
          </div>

          {/* Stat Cards */}
          <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-primary-500/15 flex items-center justify-center">
                <svg className="w-4.5 h-4.5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-sm text-surface-200/50">Total Coupons</span>
            </div>
            <p className="text-3xl font-bold text-surface-100">{stats?.totalCoupons}</p>
          </div>

          <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-accent-500/15 flex items-center justify-center">
                <svg className="w-4.5 h-4.5 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-sm text-surface-200/50">Coupons Used</span>
            </div>
            <p className="text-3xl font-bold text-accent-400">{stats?.couponsUsed}</p>
          </div>

          <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-primary-500/15 flex items-center justify-center">
                <svg className="w-4.5 h-4.5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              </div>
              <span className="text-sm text-surface-200/50">Remaining</span>
            </div>
            <p className={`text-3xl font-bold ${stats?.couponsRemaining === 0 ? 'text-danger-400' : 'text-surface-100'}`}>
              {stats?.couponsRemaining}
            </p>
          </div>

          {/* No coupons warning */}
          {stats?.couponsRemaining === 0 && (
            <div className="md:col-span-2 animate-slide-down p-4 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-400 text-sm flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">No coupons left! You have used all your coupons.</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
          <button
            onClick={handleUseCoupon}
            disabled={using || stats?.couponsRemaining === 0}
            className="flex-1 py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:from-primary-600 disabled:hover:to-primary-500 shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30 cursor-pointer"
          >
            {using ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Using...
              </span>
            ) : stats?.couponsRemaining === 0 ? (
              'No Coupons Left'
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
                Use Coupon
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('/history')}
            className="flex-1 py-3.5 px-6 rounded-xl font-semibold text-surface-200 bg-surface-800/60 hover:bg-surface-700/60 border border-surface-700/30 hover:border-surface-700/50 focus:outline-none focus:ring-2 focus:ring-surface-700/50 transition-all duration-200 cursor-pointer"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              View History
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
