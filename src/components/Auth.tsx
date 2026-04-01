/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Lock, User, Phone, MapPin, Calendar, ArrowRight, Loader2, Sparkles, ShieldCheck, Zap, LayoutGrid } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

import { auth, googleProvider, signInWithPopup } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

import { useFirebase } from '../FirebaseProvider';

interface AuthProps {
  onAuthSuccess: (user: any) => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const { t } = useLanguage();
  const { updateProfile } = useFirebase();
  const [isLogin, setIsLogin] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    loginName: '',
    email: '',
    password: '',
    mobileNumber: '',
  });

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onAuthSuccess(result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const result = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        onAuthSuccess(result.user);
      } else {
        const result = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        // Update profile with extra fields
        await updateProfile({
          loginName: formData.loginName,
          mobile: formData.mobileNumber
        });
        onAuthSuccess(result.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.03]" />
      </div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white/5 backdrop-blur-2xl rounded-[48px] border border-white/10 shadow-2xl overflow-hidden relative z-10">
        {/* Left Side: Branding & Info */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-gradient-to-br from-amber-500 to-amber-600 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="grid grid-cols-12 gap-2 p-4">
              {Array.from({ length: 144 }).map((_, i) => (
                <div key={i} className="aspect-square border border-white rounded-sm" />
              ))}
            </div>
          </div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-2xl mb-8">
              <LayoutGrid className="w-10 h-10 text-amber-600" />
            </div>
            <h1 className="text-6xl font-black text-white tracking-tighter leading-none mb-6">
              {t('common.mega')} <br/>{t('common.crossword')}
            </h1>
            <p className="text-amber-50 text-xl font-medium leading-relaxed max-w-md">
              {t('auth.joinEliteDesc')}
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <div className="font-black uppercase tracking-widest text-xs">{t('auth.realTimeSolving')}</div>
                <div className="text-sm text-amber-100">{t('auth.realTimeSolvingDesc')}</div>
              </div>
            </div>
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="font-black uppercase tracking-widest text-xs">{t('auth.secureProgress')}</div>
                <div className="text-sm text-amber-100">{t('auth.secureProgressDesc')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="p-8 md:p-16 bg-white">
          <div className="max-w-md mx-auto">
            <div className="mb-12">
              <div className="lg:hidden flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg">
                  <LayoutGrid className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-black text-slate-900 tracking-tighter">{t('common.mega')} {t('common.crossword')}</span>
              </div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3">
                {isLogin ? t('auth.welcomeBack') : t('auth.joinElite')}
              </h2>
              <p className="text-slate-500 font-medium">
                {isLogin ? t('auth.loginDesc') : t('auth.signupDesc')}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.form 
                key={isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit} 
                className="space-y-5"
              >
                {!isLogin && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                      <input
                        type="text"
                        name="loginName"
                        placeholder={t('auth.loginName')}
                        required
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-[20px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-bold text-sm"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="relative group">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                      <input
                        type="tel"
                        name="mobileNumber"
                        placeholder={t('auth.mobileNumber')}
                        required
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-[20px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-bold text-sm"
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                )}

                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                  <input
                    type="email"
                    name="email"
                    placeholder={t('auth.emailAddress')}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-[20px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-bold text-sm"
                    onChange={handleChange}
                  />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                  <input
                    type="password"
                    name="password"
                    placeholder={t('auth.password')}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-[20px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-bold text-sm"
                    onChange={handleChange}
                  />
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border-2 border-red-100 text-red-600 rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-8 shadow-2xl shadow-slate-900/20 group"
                >
                  {isLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      {isLogin ? t('auth.signIn') : t('auth.createAccount')}
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-100"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase tracking-widest font-black">
                    <span className="bg-white px-4 text-slate-400">Or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-4 bg-white border-2 border-slate-100 text-slate-900 rounded-[24px] font-black flex items-center justify-center gap-3 hover:bg-slate-50 transition-all shadow-sm group"
                >
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  {t('common.signinWithGoogle')}
                </button>
              </motion.form>
            </AnimatePresence>

            <div className="mt-12 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-slate-500 hover:text-amber-600 font-black text-xs uppercase tracking-[0.2em] transition-all"
              >
                {isLogin ? t('auth.noAccount') : t('auth.haveAccount')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
