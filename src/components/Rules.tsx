/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book, CheckCircle2, AlertTriangle, Trophy, Star, ShieldCheck, Zap, Users } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export default function Rules() {
  const { t } = useLanguage();
  const ruleGroups = [
    {
      title: t('rules.groups.structure.title'),
      icon: Book,
      color: "text-blue-600",
      bg: "bg-blue-50",
      items: t('rules.groups.structure.items') as unknown as string[]
    },
    {
      title: t('rules.groups.solving.title'),
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
      items: t('rules.groups.solving.items') as unknown as string[]
    },
    {
      title: t('rules.groups.levels.title'),
      icon: Trophy,
      color: "text-amber-600",
      bg: "bg-amber-50",
      items: t('rules.groups.levels.items') as unknown as string[]
    },
    {
      title: t('rules.groups.mistakes.title'),
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
      items: t('rules.groups.mistakes.items') as unknown as string[]
    },
    {
      title: t('rules.groups.points.title'),
      icon: Star,
      color: "text-purple-600",
      bg: "bg-purple-50",
      items: t('rules.groups.points.items') as unknown as string[]
    },
    {
      title: t('rules.groups.security.title'),
      icon: ShieldCheck,
      color: "text-slate-600",
      bg: "bg-slate-50",
      items: t('rules.groups.security.items') as unknown as string[]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12 md:space-y-16 pb-24">
      <div className="text-center space-y-3 md:space-y-4">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter leading-tight">
          {t('rules.title')} <span className="text-amber-500">{t('rules.subtitle')}</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-base md:text-lg font-medium px-4">{t('rules.description')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {ruleGroups.map((group) => (
          <div key={group.title} className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all group">
            <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
              <div className={cn("w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-[24px] flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm", group.bg)}>
                <group.icon className={cn("w-6 h-6 md:w-8 md:h-8", group.color)} />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">{group.title}</h3>
            </div>
            <ul className="space-y-4 md:space-y-5">
              {group.items.map((item, i) => (
                <li key={i} className="flex gap-3 md:gap-4 text-sm text-slate-600 leading-relaxed font-medium">
                  <div className="mt-2 w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[32px] md:rounded-[60px] p-8 md:p-24 text-center relative overflow-hidden shadow-2xl shadow-slate-900/40">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-6 md:space-y-8">
          <h3 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-tight">{t('rules.readyTitle')}</h3>
          <p className="text-slate-400 leading-relaxed text-sm md:text-lg font-medium">{t('rules.readyDesc')}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-8 pt-4">
            <div className="flex items-center gap-3 text-white font-black uppercase tracking-widest text-[10px] md:text-xs bg-white/5 px-4 py-2 rounded-full border border-white/10">
              <Zap className="w-4 h-4 md:w-5 md:h-5 text-amber-500" />
              {t('rules.realTimeSync')}
            </div>
            <div className="flex items-center gap-3 text-white font-black uppercase tracking-widest text-[10px] md:text-xs bg-white/5 px-4 py-2 rounded-full border border-white/10">
              <Users className="w-4 h-4 md:w-5 md:h-5 text-amber-500" />
              {t('rules.globalCommunity')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
