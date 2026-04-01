/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, Mail, Phone, MapPin, Calendar, Trophy, Star, Target, Zap, ArrowRight, LayoutGrid, PlusCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface ProfileProps {
  user: any;
  onAction: (tab: string) => void;
}

export default function Profile({ user, onAction }: ProfileProps) {
  const { t } = useLanguage();
  const stats = [
    { label: t('profile.totalPoints'), value: user.totalPoints?.toLocaleString() || '0', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: t('profile.currentLevel'), value: `Level ${user.currentLevel || 1}`, icon: Target, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: t('profile.solvedCells'), value: user.solvedCells?.toLocaleString() || '0', icon: Zap, color: 'text-purple-500', bg: 'bg-purple-50' },
    { label: t('profile.globalRank'), value: `#${user.rank || '-'}`, icon: Trophy, color: 'text-green-500', bg: 'bg-green-50' },
  ];

  const recentCrosswords = [
    { id: 1, title: 'Mega Diwali Special', progress: 85, date: 'Oct 24, 2025', difficulty: 'Hard' },
    { id: 2, title: 'Weekly Challenge #42', progress: 100, date: 'Oct 20, 2025', difficulty: 'Medium' },
    { id: 3, title: 'Marathi Literature', progress: 45, date: 'Oct 18, 2025', difficulty: 'Expert' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 md:space-y-12">
      {/* Profile Header */}
      <div className="bg-white rounded-[32px] md:rounded-[48px] p-6 md:p-12 border border-slate-100 shadow-sm flex flex-col lg:flex-row items-center gap-8 md:gap-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 md:w-64 md:h-64 bg-amber-50 rounded-full -mr-24 -mt-24 md:-mr-32 md:-mt-32 opacity-50 pointer-events-none" />
        
        <div className="w-32 h-32 md:w-40 md:h-40 bg-slate-100 rounded-[32px] md:rounded-[48px] flex items-center justify-center text-slate-400 relative shrink-0 overflow-hidden shadow-inner">
          {user.photoURL ? (
            <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <User className="w-16 h-16 md:w-20 md:h-20" />
          )}
          <div className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 w-10 h-10 md:w-12 md:h-12 bg-amber-500 rounded-xl md:rounded-2xl flex items-center justify-center text-white border-4 border-white shadow-lg">
            <Star className="w-5 h-5 md:w-6 md:h-6 fill-current" />
          </div>
        </div>

        <div className="flex-1 text-center lg:text-left relative z-10 w-full">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 md:gap-4 mb-4 md:mb-6">
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight truncate">{user.loginName || user.displayName || 'User'}</h1>
            <div className="flex justify-center lg:justify-start">
              <span className="inline-flex items-center px-3 md:px-4 py-1 md:py-1.5 bg-amber-100 text-amber-700 text-[10px] md:text-xs font-black uppercase tracking-widest rounded-full border border-amber-200">
                {t('profile.proBadge')}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center lg:justify-start gap-3 md:gap-4 mt-6 md:mt-8">
            <div className="flex items-center gap-2 md:gap-3 px-4 md:px-5 py-2 md:py-2.5 bg-slate-50 rounded-xl md:rounded-2xl text-xs md:text-sm font-semibold text-slate-600 border border-slate-100 max-w-full overflow-hidden">
              <Mail className="w-4 h-4 md:w-4.5 md:h-4.5 text-slate-400 shrink-0" /> 
              <span className="truncate">{user.email}</span>
            </div>
            {user.mobile && (
              <div className="flex items-center gap-2 md:gap-3 px-4 md:px-5 py-2 md:py-2.5 bg-slate-50 rounded-xl md:rounded-2xl text-xs md:text-sm font-semibold text-slate-600 border border-slate-100">
                <Phone className="w-4 h-4 md:w-4.5 md:h-4.5 text-slate-400 shrink-0" /> {user.mobile}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-row lg:flex-col gap-3 shrink-0 w-full lg:w-auto">
          <button className="flex-1 lg:flex-none px-6 md:px-8 py-3 md:py-4 bg-slate-900 text-white rounded-xl md:rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 text-sm md:text-base">
            {t('profile.editProfile')}
          </button>
          <button className="flex-1 lg:flex-none px-6 md:px-8 py-3 md:py-4 bg-white border-2 border-slate-100 text-slate-600 rounded-xl md:rounded-2xl font-bold hover:bg-slate-50 transition-all text-sm md:text-base">
            {t('profile.settings')}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 md:p-10 rounded-[24px] md:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className={cn("p-3 md:p-5 rounded-xl md:rounded-2xl inline-block mb-4 md:mb-8", stat.bg)}>
              <stat.icon className={cn("w-6 h-6 md:w-10 md:h-10", stat.color)} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 md:mb-2">{stat.label}</p>
            <p className="text-xl md:text-4xl font-black text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
        <div className="lg:col-span-2 space-y-8 md:space-y-12">
          {/* Recently Played */}
          <div className="bg-white rounded-[32px] md:rounded-[48px] p-6 md:p-12 border border-slate-100 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 md:mb-10 gap-4">
              <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{t('profile.recentlySolved')}</h3>
              <button className="text-slate-400 font-bold text-sm hover:text-slate-900 transition-colors text-left sm:text-right">{t('profile.viewHistory')}</button>
            </div>
            <div className="space-y-4 md:space-y-6">
              {recentCrosswords.map((cw) => (
                <div key={cw.id} className="group p-4 md:p-6 bg-slate-50 rounded-2xl md:rounded-3xl border border-transparent hover:border-amber-200 hover:bg-amber-50 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <LayoutGrid className="w-5 h-5 md:w-6 md:h-6 text-amber-600" />
                      </div>
                      <div className="max-w-[150px] sm:max-w-none">
                        <h4 className="text-base md:text-lg font-black text-slate-900 truncate">{cw.title}</h4>
                        <p className="text-xs md:text-sm font-medium text-slate-500">{cw.date} • {cw.difficulty}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg md:text-xl font-black text-slate-900">{cw.progress}%</p>
                      <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('profile.progress')}</p>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 md:h-2 overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        cw.progress === 100 ? "bg-green-500" : "bg-amber-500"
                      )} 
                      style={{ width: `${cw.progress}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Created Crosswords Section */}
          <div className="bg-amber-50 rounded-[32px] md:rounded-[48px] p-6 md:p-12 border border-amber-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/20 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 md:mb-10 gap-4">
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">My Created Crosswords</h3>
                  <p className="text-sm text-slate-500 font-medium mt-1">Manage the puzzles you've built for the community.</p>
                </div>
                <button 
                  onClick={() => onAction('my-crosswords')}
                  className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 flex items-center gap-2"
                >
                  Manage All <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 text-center border border-white/50">
                <LayoutGrid className="w-12 h-12 text-amber-300 mx-auto mb-4" />
                <p className="text-slate-600 font-bold mb-6">You can view, edit, and track plays for all your created puzzles in one place.</p>
                <button 
                  onClick={() => onAction('create')}
                  className="px-8 py-4 bg-amber-500 text-white rounded-2xl font-black text-sm hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" /> Create New Puzzle
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 md:space-y-8">
          {/* Level Progression */}
          <div className="bg-slate-900 rounded-[32px] md:rounded-[48px] p-8 md:p-10 text-white relative overflow-hidden shadow-2xl shadow-slate-900/40">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6 md:mb-8">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-amber-500 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <Zap className="w-5 h-5 md:w-6 md:h-6 text-white fill-current" />
                </div>
                <h3 className="text-lg md:text-xl font-black tracking-tight">{t('profile.levelProgression')}</h3>
              </div>
              
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Level 42</span>
                <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Level 43</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3 md:h-4 mb-6 md:mb-8 p-0.5 md:p-1">
                <div className="bg-gradient-to-r from-amber-600 to-amber-400 h-full rounded-full shadow-[0_0_20px_rgba(245,158,11,0.5)]" style={{ width: '65%' }} />
              </div>
              <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                {t('profile.solveMore').replace('{count}', '12').replace('{next}', '43').replace('{points}', '500')}
              </p>
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-[32px] md:rounded-[48px] p-8 md:p-12 border border-slate-100 shadow-sm">
            <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight mb-8 md:mb-10">{t('profile.recentAchievements')}</h3>
            <div className="space-y-6 md:space-y-8">
              {[
                { title: 'Early Bird', desc: 'Solved 100 cells in one day', date: '2 days ago', color: 'text-blue-500', bg: 'bg-blue-50' },
                { title: 'Perfect Streak', desc: '50 cells with zero mistakes', date: '5 days ago', color: 'text-purple-500', bg: 'bg-purple-50' },
                { title: 'Level Up', desc: 'Reached Level 40', date: '1 week ago', color: 'text-amber-500', bg: 'bg-amber-50' },
              ].map((ach, i) => (
                <div key={i} className="flex gap-4 md:gap-5 group cursor-pointer">
                  <div className={cn("w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110", ach.bg, ach.color)}>
                    <Trophy className="w-6 h-6 md:w-7 md:h-7" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm md:text-base font-black text-slate-900 mb-0.5 md:mb-1 truncate">{ach.title}</h4>
                    <p className="text-xs md:text-sm font-medium text-slate-500 mb-1.5 md:mb-2 leading-tight line-clamp-2">{ach.desc}</p>
                    <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{ach.date}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 md:mt-12 py-4 md:py-5 border-2 border-slate-50 rounded-xl md:rounded-[24px] text-xs md:text-sm font-black text-slate-600 hover:bg-slate-50 hover:border-slate-100 transition-all flex items-center justify-center gap-2 md:gap-3">
              {t('profile.viewAllAchievements')} <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
