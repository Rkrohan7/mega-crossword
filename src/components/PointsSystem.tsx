/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Zap, Trophy, Share2, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export default function PointsSystem() {
  const { t } = useLanguage();
  const pointRules = [
    { label: t('pointsSystem.socialSharing'), points: '+50', icon: Share2, color: 'text-blue-500', bg: 'bg-blue-50', desc: t('pointsSystem.socialSharingDesc') },
    { label: t('pointsSystem.dailyWin'), points: '+100', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50', desc: t('pointsSystem.dailyWinDesc') },
    { label: t('pointsSystem.levelUp'), points: '+500', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50', desc: t('pointsSystem.levelUpDesc') },
    { label: t('pointsSystem.rankImprovement'), points: '+200', icon: Trophy, color: 'text-purple-500', bg: 'bg-purple-50', desc: t('pointsSystem.rankImprovementDesc') },
  ];

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-16 pb-24">
      <div className="text-center space-y-4">
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">{t('pointsSystem.title')} <span className="text-amber-500">{t('pointsSystem.subtitle')}</span></h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg font-medium">{t('pointsSystem.description')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {pointRules.map((rule) => (
          <div key={rule.label} className="group bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all flex items-start gap-8">
            <div className={cn("p-6 rounded-[32px] shrink-0 transition-transform group-hover:scale-110", rule.bg)}>
              <rule.icon className={cn("w-10 h-10", rule.color)} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{rule.label}</h3>
                <span className={cn("text-2xl font-black", rule.color)}>{rule.points}</span>
              </div>
              <p className="text-base text-slate-500 leading-relaxed font-medium">{rule.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[60px] p-16 md:p-24 text-center text-white relative overflow-hidden shadow-2xl shadow-slate-900/40">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="w-24 h-24 bg-white/10 rounded-[40px] flex items-center justify-center mx-auto mb-10 shadow-inner">
            <Star className="w-12 h-12 text-amber-400 fill-current" />
          </div>
          <h3 className="text-4xl font-black mb-6 tracking-tight">{t('pointsSystem.ultimateGoal')}</h3>
          <p className="text-lg text-slate-400 max-w-xl mx-auto mb-12 leading-relaxed">
            {t('pointsSystem.ultimateGoalDesc')}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-white/5 rounded-[32px] border border-white/5">
              <p className="text-3xl font-black text-amber-400 mb-1">4,000</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('pointsSystem.totalLevels')}</p>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-[32px] border border-white/5">
              <p className="text-3xl font-black text-amber-400 mb-1">133K</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('pointsSystem.totalCells')}</p>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-[32px] border border-white/5">
              <p className="text-3xl font-black text-amber-400 mb-1">43K</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('pointsSystem.totalWords')}</p>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-[32px] border border-white/5">
              <p className="text-3xl font-black text-amber-400 mb-1">#1</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('pointsSystem.globalRank')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
