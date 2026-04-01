/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Star, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface LevelProgressionProps {
  currentLevel: number;
  solvedCells: number;
  onClose: () => void;
}

export default function LevelProgression({ currentLevel, solvedCells, onClose }: LevelProgressionProps) {
  const { t } = useLanguage();
  const cellsInCurrentLevel = solvedCells % 23;
  const progress = (cellsInCurrentLevel / 23) * 100;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-900/20 border border-slate-100 text-center animate-in zoom-in-95 duration-300">
        <div className="w-24 h-24 bg-amber-50 rounded-[32px] flex items-center justify-center mx-auto mb-8 relative">
          <Trophy className="w-12 h-12 text-amber-600" />
          <div className="absolute -top-2 -right-2 w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center text-white border-4 border-white shadow-lg">
            <Star className="w-5 h-5 fill-current" />
          </div>
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 mb-2">{t('levelProgression.title')} {currentLevel} {t('common.explore')}!</h2>
        <p className="text-slate-500 mb-10">{t('profile.solveMore').replace('{count}', (23 - cellsInCurrentLevel).toString()).replace('{next}', (currentLevel + 1).toString()).replace('{points}', '500')}</p>

        <div className="space-y-6 mb-12">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="text-slate-400">{t('levelProgression.nextLevel')} {currentLevel + 1}</span>
            <span className="text-amber-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden p-1">
            <div 
              className="bg-amber-500 h-2 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)] transition-all duration-1000" 
              style={{ width: `${progress}%` }} 
            />
          </div>
          <p className="text-xs text-slate-400 italic">
            {t('levelProgression.remainingCells').replace('{count}', (23 - cellsInCurrentLevel).toString())}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <Zap className="w-6 h-6 text-amber-600 mx-auto mb-2" />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t('levelProgression.levelUpBonus')}</p>
            <p className="text-xl font-bold text-slate-900">+500</p>
          </div>
          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t('leaderboard.rank')}</p>
            <p className="text-xl font-bold text-slate-900">#124</p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
        >
          {t('common.startSolving')}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
