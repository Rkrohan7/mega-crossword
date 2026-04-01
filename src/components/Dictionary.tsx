/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, BookOpen, ArrowRight, Star, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export default function Dictionary() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = React.useState('');

  const mockWords = [
    { word: 'कमल', meaning: 'A lotus flower, often associated with purity and beauty.', example: 'कमल हे भारताचे राष्ट्रीय फूल आहे.', category: 'Nature' },
    { word: 'आकाश', meaning: 'The vast expanse of the sky or firmament.', example: 'आज आकाश खूप निळे आणि स्वच्छ आहे.', category: 'Nature' },
    { word: 'मित्र', meaning: 'A person with whom one has a bond of mutual affection.', example: 'माझा मित्र संकटात नेहमी मदत करतो.', category: 'Human' },
    { word: 'ज्ञान', meaning: 'Knowledge, wisdom, or understanding acquired through experience.', example: 'ज्ञान हे सर्वात मोठे धन आहे.', category: 'Abstract' },
    { word: 'प्रवास', meaning: 'The act of traveling from one place to another.', example: 'आमचा कोकणचा प्रवास खूप आनंददायी होता.', category: 'Action' },
    { word: 'शाळा', meaning: 'An institution for educating children.', example: 'मुले उत्साहाने शाळेत जातात.', category: 'Place' },
  ];

  const filteredWords = mockWords.filter(w => 
    w.word.includes(searchTerm) || 
    w.meaning.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-16 pb-24">
      <div className="text-center space-y-4">
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">{t('dictionary.title')} <span className="text-amber-500">{t('dictionary.subtitle')}</span></h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg">{t('dictionary.description')}</p>
      </div>

      <div className="relative max-w-3xl mx-auto">
        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
          <Search className="w-7 h-7 text-slate-400" />
        </div>
        <input
          type="text"
          placeholder={t('dictionary.searchPlaceholder')}
          className="w-full pl-16 pr-8 py-6 bg-white border border-slate-100 rounded-[40px] shadow-2xl shadow-slate-200/50 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-xl font-medium"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredWords.map((item, i) => (
          <div key={i} className="group bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-amber-50 rounded-[24px] flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-slate-900 tracking-tight">{item.word}</h3>
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">{item.category}</span>
                  </div>
                </div>
                <button className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-amber-500 hover:bg-amber-50 transition-all">
                  <Star className="w-5 h-5" />
                </button>
              </div>
              <p className="text-slate-600 mb-8 leading-relaxed text-lg">{item.meaning}</p>
            </div>
            
            <div className="space-y-4">
              <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Info className="w-12 h-12" />
                </div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{t('dictionary.examples')}</p>
                <p className="text-slate-600 italic font-medium">{item.example}</p>
              </div>
              <button className="w-full py-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-amber-600 transition-colors group/btn">
                {t('common.explore')}
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}

        {filteredWords.length === 0 && (
          <div className="col-span-full text-center py-32 space-y-6">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
              <Search className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <p className="text-2xl font-bold text-slate-900">{t('dictionary.noResults')}</p>
              <p className="text-slate-500">{t('dictionary.description')}</p>
            </div>
            <button 
              onClick={() => setSearchTerm('')}
              className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
            >
              {t('common.search')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
