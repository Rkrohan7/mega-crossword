/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Play, Info, CheckCircle2, AlertCircle, ZoomIn, Share2, Trophy, CreditCard } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Tutorial() {
  const { t } = useLanguage();
  
  const icons = [Info, ZoomIn, CheckCircle2, AlertCircle, Share2, Trophy, CreditCard];
  const steps = (t('tutorial.steps') as unknown as { title: string, description: string }[]).map((step, i) => ({
    ...step,
    icon: icons[i] || Info
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12 md:space-y-16 pb-24">
      <div className="text-center space-y-3 md:space-y-4">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter leading-tight">
          {t('tutorial.title')} <span className="text-amber-500">{t('tutorial.subtitle')}</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-base md:text-lg font-medium px-4">{t('tutorial.description')}</p>
      </div>

      {/* Video Placeholder */}
      <div className="aspect-video bg-slate-900 rounded-[32px] md:rounded-[60px] flex items-center justify-center group cursor-pointer relative overflow-hidden shadow-2xl shadow-slate-900/40 border-4 md:border-8 border-white">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-60" />
        <div className="relative z-10 flex flex-col items-center gap-4 md:gap-8">
          <div className="w-16 h-16 md:w-24 md:h-24 bg-amber-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl shadow-amber-500/40">
            <Play className="w-8 h-8 md:w-12 md:h-12 text-white fill-current" />
          </div>
          <span className="text-white font-black text-lg md:text-2xl tracking-tight uppercase">{t('tutorial.watchVideo')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {steps.map((step, i) => (
          <div key={i} className="group p-6 md:p-8 bg-white rounded-[32px] md:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all flex flex-col gap-4 md:gap-6">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-50 rounded-xl md:rounded-[24px] flex items-center justify-center group-hover:scale-110 transition-transform text-slate-600">
              <step.icon className="w-6 h-6 md:w-8 md:h-8" />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-2 md:mb-3 tracking-tight">{step.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
