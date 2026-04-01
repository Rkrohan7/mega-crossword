/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HelpCircle, ChevronDown, MessageSquare, Mail, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export default function FAQs() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const faqs = t('faqs.items') as unknown as { question: string, answer: string }[];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12 md:space-y-16 pb-24">
      <div className="text-center space-y-3 md:space-y-4">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter leading-tight">
          {t('faqs.title')} <span className="text-amber-500">{t('faqs.subtitle')}</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-base md:text-lg font-medium px-4">{t('faqs.description')}</p>
      </div>

      <div className="space-y-4 md:space-y-6">
        {faqs.map((faq, i) => (
          <div key={i} className={cn(
            "bg-white rounded-[24px] md:rounded-[40px] border transition-all duration-500 overflow-hidden",
            openIndex === i ? "border-amber-200 shadow-2xl shadow-amber-500/5" : "border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50"
          )}>
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full px-6 md:px-10 py-6 md:py-8 flex items-center justify-between text-left hover:bg-slate-50/50 transition-colors group"
            >
              <span className={cn(
                "text-base md:text-xl font-bold tracking-tight transition-colors pr-4",
                openIndex === i ? "text-amber-600" : "text-slate-900 group-hover:text-amber-600"
              )}>{faq.question}</span>
              <div className={cn(
                "w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-all shrink-0",
                openIndex === i ? "bg-amber-500 text-white rotate-180" : "bg-slate-50 text-slate-400 group-hover:bg-amber-50 group-hover:text-amber-500"
              )}>
                <ChevronDown className="w-5 h-5 md:w-6 md:h-6" />
              </div>
            </button>
            <div className={cn(
              "grid transition-all duration-500 ease-in-out",
              openIndex === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            )}>
              <div className="overflow-hidden">
                <div className="px-6 md:px-10 pb-6 md:pb-10 text-slate-600 leading-relaxed text-sm md:text-lg font-medium border-t border-slate-50 pt-4 md:pt-6">
                  {faq.answer}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[32px] md:rounded-[60px] p-8 md:p-24 text-center relative overflow-hidden shadow-2xl shadow-slate-900/40">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-6 md:space-y-10">
          <div className="w-16 h-16 md:w-24 md:h-24 bg-white/10 rounded-2xl md:rounded-[32px] flex items-center justify-center mx-auto text-amber-500 backdrop-blur-md border border-white/10">
            <MessageSquare className="w-8 h-8 md:w-12 md:h-12" />
          </div>
          <div className="space-y-3 md:space-y-4">
            <h3 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-tight">{t('faqs.stillQuestions')}</h3>
            <p className="text-slate-400 leading-relaxed text-sm md:text-lg font-medium">
              {t('faqs.supportDesc')}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 pt-4">
            <a 
              href="mailto:screenandplay@gmail.com"
              className="w-full sm:w-auto px-8 md:px-12 py-4 md:py-5 bg-amber-500 text-white rounded-2xl font-black text-sm md:text-lg hover:bg-amber-600 transition-all shadow-2xl shadow-amber-500/20 flex items-center justify-center gap-3 group active:scale-95"
            >
              <Mail className="w-5 h-5 md:w-6 md:h-6" />
              {t('faqs.contactSupport')}
              <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
