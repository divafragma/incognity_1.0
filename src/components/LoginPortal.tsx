/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, User, ShieldAlert, CheckCircle, GraduationCap, Users } from 'lucide-react';

interface LoginPortalProps {
  onLoginSuccess: (data: any) => void;
}

export default function LoginPortal({ onLoginSuccess }: LoginPortalProps) {
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('password123');
  const [schoolCode, setSchoolCode] = useState('SMP-01');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, schoolCode })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan sistem.');
      }

      onLoginSuccess(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (usr: string, rle: 'student' | 'teacher') => {
    setRole(rle);
    setUsername(usr);
    setPassword('password123');
    setSchoolCode('SMP-01');
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="bg-brand-600 p-3 rounded-2xl shadow-lg shadow-brand-100 flex items-center justify-center text-white">
            <BookOpen className="h-10 w-10" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-display font-bold tracking-tight text-slate-900">
          INCOGNITY
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Intelligent Cognitive Analytics for Personalized Learning
        </p>
        <p className="mt-1 text-center text-xs text-brand-600 font-medium">
          Sistem Deteksi Profil Belajar Murid Berbasis Adaptive STEM Learning
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl border border-slate-100 rounded-3xl sm:px-10">
          
          {/* Role Toggle Selector */}
          <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
            <button
              onClick={() => { setRole('student'); setUsername(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                role === 'student'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Portal Siswa
            </button>
            <button
              onClick={() => { setRole('teacher'); setUsername(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                role === 'teacher'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-4 w-4" />
              Portal Guru
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                {role === 'student' ? 'Username / NIS Siswa' : 'Username Guru'}
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={role === 'student' ? 'Masukkan "raka", "anisa", atau "budi"' : 'Masukkan "ani", "pakbudi", atau "citra"'}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Sandi Keamanan
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Kode Registrasi Sekolah (Simulasi Saja)
              </label>
              <input
                type="text"
                required
                value={schoolCode}
                onChange={(e) => setSchoolCode(e.target.value)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 font-mono text-sm uppercase"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Kode sekolah default: <strong>SMP-01</strong>
              </span>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-700 text-xs">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all cursor-pointer shadow-md shadow-brand-100 flex items-center justify-center"
            >
              {loading ? 'Menghubungkan...' : 'Masuk ke Sistem'}
            </button>
          </form>

          {/* Quick Login Accounts to ease testing */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-semibold text-slate-600 mb-3 text-center">
              Akses Cepat Pengujian (Gunakan untuk Masuk)
            </h4>
            
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Akun Siswa:</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleQuickLogin('raka', 'student')}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 hover:border-brand-200 text-xs font-medium rounded-lg transition-all"
                  >
                    Raka
                  </button>
                  <button
                    onClick={() => handleQuickLogin('anisa', 'student')}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 hover:border-brand-200 text-xs font-medium rounded-lg transition-all"
                  >
                    Anisa
                  </button>
                  <button
                    onClick={() => handleQuickLogin('budi', 'student')}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 hover:border-brand-200 text-xs font-medium rounded-lg transition-all"
                  >
                    Budi
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Akun Guru:</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleQuickLogin('ani', 'teacher')}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 hover:border-brand-200 text-xs font-medium rounded-lg transition-all"
                  >
                    Bu Ani (Mat)
                  </button>
                  <button
                    onClick={() => handleQuickLogin('pakbudi', 'teacher')}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 hover:border-brand-200 text-xs font-medium rounded-lg transition-all"
                  >
                    Pak Budi (IPA)
                  </button>
                  <button
                    onClick={() => handleQuickLogin('citra', 'teacher')}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 hover:border-brand-200 text-xs font-medium rounded-lg transition-all"
                  >
                    Bu Citra (Inf)
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
