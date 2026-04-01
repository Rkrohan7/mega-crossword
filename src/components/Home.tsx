/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Book, PlayCircle, BookOpen, HelpCircle, 
  Ticket, LayoutGrid, PlusCircle, Globe,
  ArrowRight, CheckCircle2, Star, Zap, Users, Trophy
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'motion/react';

interface HomeProps {
  onAction: (action: string) => void;
}

export default function Home({ onAction }: HomeProps) {
  const { t } = useLanguage();
  const sections = [
    { id: 'solve', title: t('common.solve'), description: t('home.solveDesc'), icon: LayoutGrid, color: 'bg-amber-600', text: 'text-white' },
    { id: 'create', title: t('common.create'), description: t('home.createDesc'), icon: PlusCircle, color: 'bg-slate-800', text: 'text-white' },
    { id: 'others', title: t('common.others'), description: t('home.othersDesc'), icon: Globe, color: 'bg-blue-600', text: 'text-white' },
    { id: 'leaderboard', title: t('common.leaderboard'), description: t('home.leaderboardDesc'), icon: Trophy, color: 'bg-purple-600', text: 'text-white' },
    { id: 'rules', title: t('common.rules'), description: t('home.rulesDesc'), icon: Book, color: 'bg-white', text: 'text-slate-900', border: true },
    { id: 'tutorial', title: t('common.tutorial'), description: t('home.tutorialDesc'), icon: PlayCircle, color: 'bg-white', text: 'text-slate-900', border: true },
    { id: 'dictionary', title: t('common.dictionary'), description: t('home.dictionaryDesc'), icon: BookOpen, color: 'bg-white', text: 'text-slate-900', border: true },
    { id: 'faqs', title: t('common.faqs'), description: t('home.faqsDesc'), icon: HelpCircle, color: 'bg-white', text: 'text-slate-900', border: true },
  ];

  return (
    <div className="space-y-16 md:space-y-32 pb-24">
      {/* Hero Section */}
      <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden bg-slate-900 px-4">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse delay-1000" />
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),_linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-6 py-2 bg-amber-500/10 text-amber-500 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-8 border border-amber-500/20">
              {t('common.mega')} Experience
            </span>
            <h1 className="text-5xl sm:text-7xl md:text-9xl font-black text-white tracking-tighter mb-8 leading-[0.9]">
              {t('common.mega')} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
                {t('common.crossword')}
              </span>
            </h1>
            <p className="text-lg md:text-2xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
              {t('home.heroSubtitle')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={() => onAction('solve')}
                className="w-full sm:w-auto px-12 py-6 bg-amber-500 text-white rounded-[24px] font-black text-lg hover:bg-amber-600 transition-all shadow-[0_20px_50px_rgba(245,158,11,0.3)] flex items-center justify-center gap-3 group active:scale-95"
              >
                {t('common.startSolving').toUpperCase()}
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => onAction('tutorial')}
                className="w-full sm:w-auto px-12 py-6 bg-white/5 text-white rounded-[24px] font-black text-lg hover:bg-white/10 transition-all backdrop-blur-xl border border-white/10 flex items-center justify-center gap-3 active:scale-95"
              >
                <PlayCircle className="w-6 h-6" />
                {t('common.watchTutorial').toUpperCase()}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Floating Stats - Desktop Only */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 hidden xl:flex items-center gap-12 text-white/40 font-black text-[10px] uppercase tracking-[0.3em]">
          <div className="flex items-center gap-3">
            <span className="text-amber-500">01</span>
            <span>Daily Challenges</span>
          </div>
          <div className="w-1 h-1 bg-white/20 rounded-full" />
          <div className="flex items-center gap-3">
            <span className="text-amber-500">02</span>
            <span>Global Rankings</span>
          </div>
          <div className="w-1 h-1 bg-white/20 rounded-full" />
          <div className="flex items-center gap-3">
            <span className="text-amber-500">03</span>
            <span>Custom Creation</span>
          </div>
        </div>
      </section>

      {/* Main Grid - Bento Style */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[320px]">
          {sections.map((section, idx) => (
            <motion.button
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => onAction(section.id)}
              className={cn(
                "group p-10 rounded-[48px] transition-all duration-500 text-left flex flex-col justify-between relative overflow-hidden",
                section.color,
                section.text,
                section.id === 'solve' && "md:col-span-2 md:row-span-2",
                section.id === 'create' && "lg:col-span-2",
                section.border ? "bg-white border border-slate-100 hover:border-amber-200 hover:bg-amber-50/30 shadow-sm" : "hover:shadow-2xl hover:shadow-slate-900/20"
              )}
            >
              {/* Decorative Background for colored cards */}
              {!section.border && (
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:scale-150 transition-transform duration-700" />
              )}
              
              <div className="relative z-10">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6",
                  section.border ? "bg-slate-100 text-slate-900" : "bg-white/20 text-white"
                )}>
                  <section.icon className="w-8 h-8" />
                </div>
                <h3 className={cn(
                  "font-black tracking-tighter leading-none mb-4",
                  section.id === 'solve' ? "text-4xl md:text-6xl" : "text-2xl md:text-3xl"
                )}>
                  {section.title}
                </h3>
                <p className={cn(
                  "font-medium leading-relaxed max-w-xs",
                  section.id === 'solve' ? "text-lg opacity-80" : "text-sm opacity-60",
                  section.border ? "text-slate-500" : "text-white"
                )}>
                  {section.description}
                </p>
              </div>

              <div className="relative z-10 flex items-center gap-3 text-[10px] font-black group-hover:gap-5 transition-all uppercase tracking-[0.2em]">
                {t('common.explore')} <ArrowRight className="w-5 h-5" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Quick Stats - Modern Dark Section */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="bg-slate-900 rounded-[64px] p-12 md:p-24 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(circle,_white_1px,_transparent_1px)] bg-[size:32px_32px]" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
            {[
              { label: t('common.totalCells'), value: '133,000', icon: LayoutGrid },
              { label: t('common.totalLevels'), value: '4,000', icon: Star },
              { label: t('common.totalWords'), value: '43,360', icon: CheckCircle2 }
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center text-center group">
                <div className="w-20 h-20 bg-white/5 rounded-[32px] flex items-center justify-center mb-8 group-hover:bg-amber-500/10 transition-colors duration-500">
                  <stat.icon className="w-10 h-10 text-amber-500" />
                </div>
                <p className="text-5xl md:text-7xl font-black tracking-tighter mb-4 tabular-nums">
                  {stat.value}
                </p>
                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
