/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Medal, User, ArrowUp, ArrowDown, Search, Star, Zap, Target } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface LeaderboardProps {
  entries: any[];
  currentUser: any;
}

export default function Leaderboard({ entries, currentUser }: LeaderboardProps) {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredEntries = entries.filter(entry => 
    entry.loginName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const topThree = entries.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 md:space-y-12 pb-24">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-8">
        <div className="flex items-center gap-4 md:gap-6 w-full lg:w-auto">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-amber-500 rounded-2xl md:rounded-[32px] flex items-center justify-center text-white shadow-2xl shadow-amber-500/20 shrink-0">
            <Trophy className="w-8 h-8 md:w-10 md:h-10" />
          </div>
          <div className="space-y-0.5 md:space-y-1">
            <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter uppercase leading-tight">
              {t('leaderboard.title')} <span className="text-amber-500">{t('leaderboard.subtitle')}</span>
            </h2>
            <p className="text-sm md:text-lg text-slate-500 font-medium tracking-tight line-clamp-1">{t('leaderboard.description')}</p>
          </div>
        </div>
        <div className="relative w-full lg:w-80 group">
          <Search className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
          <input
            type="text"
            placeholder={t('leaderboard.searchPlaceholder')}
            className="w-full pl-12 md:pl-14 pr-5 md:pr-6 py-3.5 md:py-5 bg-white border-2 border-slate-100 rounded-xl md:rounded-[24px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-base md:text-lg font-bold placeholder:text-slate-300 shadow-sm"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 pt-4 md:pt-8">
        {topThree.map((entry, i) => (
          <div 
            key={entry.uid}
            className={cn(
              "relative p-8 md:p-10 rounded-[32px] md:rounded-[48px] border-2 transition-all duration-500 flex flex-col items-center text-center group overflow-hidden",
              i === 0 ? "bg-slate-900 text-white border-slate-800 shadow-2xl shadow-slate-900/20 lg:scale-105 z-10 sm:col-span-2 lg:col-span-1" : "bg-white text-slate-900 border-slate-100 shadow-sm hover:shadow-xl"
            )}
          >
            <div className={cn(
              "absolute top-0 left-0 w-full h-1.5 md:h-2",
              i === 0 ? "bg-amber-500" : i === 1 ? "bg-slate-300" : "bg-amber-700"
            )} />
            
            <div className="relative mb-6 md:mb-8">
              <div className={cn(
                "w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center text-2xl md:text-3xl font-black border-4 transition-transform group-hover:scale-110 duration-500",
                i === 0 ? "bg-amber-500 border-white/20 text-white" : "bg-slate-50 border-slate-100 text-slate-400"
              )}>
                {entry.loginName.charAt(0).toUpperCase()}
              </div>
              <div className={cn(
                "absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg",
                i === 0 ? "bg-white text-amber-500" : "bg-slate-900 text-white"
              )}>
                <Medal className="w-5 h-5 md:w-6 md:h-6" />
              </div>
            </div>

            <h3 className="text-xl md:text-2xl font-black mb-1 md:mb-2 tracking-tight uppercase truncate w-full px-4">{entry.loginName}</h3>
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <Star className="w-4 h-4 md:w-5 md:h-5 text-amber-500" />
              <span className={cn("text-base md:text-lg font-bold", i === 0 ? "text-slate-400" : "text-slate-500")}>{t('leaderboard.rank')} #{i + 1}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full pt-4 md:pt-6 border-t border-current opacity-10">
              <div className="space-y-0.5 md:space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-50">{t('common.points')}</p>
                <p className="text-lg md:text-xl font-black">{entry.points.toLocaleString()}</p>
              </div>
              <div className="space-y-0.5 md:space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-50">{t('leaderboard.cells')}</p>
                <p className="text-lg md:text-xl font-black">{entry.solvedCells.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[32px] md:rounded-[48px] border-2 border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50 border-b-2 border-slate-100">
                <th className="px-6 md:px-10 py-6 md:py-8 text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('leaderboard.rank')}</th>
                <th className="px-6 md:px-10 py-6 md:py-8 text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('leaderboard.solver')}</th>
                <th className="px-6 md:px-10 py-6 md:py-8 text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('leaderboard.cells')}</th>
                <th className="px-6 md:px-10 py-6 md:py-8 text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('leaderboard.words')}</th>
                <th className="px-6 md:px-10 py-6 md:py-8 text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('leaderboard.points')}</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-50">
              {filteredEntries.map((entry, index) => {
                const isCurrentUser = entry.uid === currentUser?.uid;

                return (
                  <tr 
                    key={entry.uid}
                    className={cn(
                      "transition-all duration-300 group",
                      isCurrentUser ? "bg-amber-50/50" : "hover:bg-slate-50/50"
                    )}
                  >
                    <td className="px-6 md:px-10 py-6 md:py-8">
                      <div className="flex items-center gap-4">
                        <span className={cn(
                          "text-lg md:text-xl font-black w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-colors",
                          index < 3 ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                        )}>
                          {index + 1}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8">
                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-slate-100 flex items-center justify-center text-slate-900 font-black text-base md:text-lg group-hover:scale-110 transition-transform">
                          {entry.loginName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className={cn(
                            "text-lg md:text-xl font-black tracking-tight",
                            isCurrentUser ? "text-amber-600" : "text-slate-900"
                          )}>
                            {entry.loginName}
                          </span>
                          {isCurrentUser && (
                            <span className="text-[9px] md:text-[10px] font-black text-amber-500 uppercase tracking-widest">{t('leaderboard.you')}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                        <span className="text-base md:text-lg font-bold text-slate-600">{entry.solvedCells.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                        <span className="text-base md:text-lg font-bold text-slate-600">{entry.solvedWords.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8">
                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="flex flex-col">
                          <span className="text-xl md:text-2xl font-black text-slate-900">
                            {entry.points.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 px-2 md:px-3 py-1 bg-green-50 text-green-600 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest">
                          <ArrowUp className="w-2.5 h-2.5 md:w-3 md:h-3" />
                          {t('leaderboard.up')}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
