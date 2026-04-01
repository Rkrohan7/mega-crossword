/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Share2, Twitter, Facebook, MessageCircle, Copy, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface SocialSharingProps {
  progress: number;
  onClose: () => void;
}

export default function SocialSharing({ progress, onClose }: SocialSharingProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = React.useState(false);

  const shareText = t('socialSharing.shareMessage').replace('{count}', progress.toString());

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-900/20 border border-slate-100 text-center animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 bg-amber-50 rounded-[32px] flex items-center justify-center mx-auto mb-8">
          <Share2 className="w-10 h-10 text-amber-600" />
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 mb-2">{t('socialSharing.title')}</h2>
        <p className="text-slate-500 mb-8">{t('socialSharing.description').replace('{count}', progress.toString())}</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all group">
            <Twitter className="w-6 h-6 text-slate-400 group-hover:text-blue-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Twitter</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl hover:bg-blue-50 hover:text-blue-700 transition-all group">
            <Facebook className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Facebook</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl hover:bg-green-50 hover:text-green-600 transition-all group">
            <MessageCircle className="w-6 h-6 text-slate-400 group-hover:text-green-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">WhatsApp</span>
          </button>
        </div>

        <div className="relative mb-8">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Copy className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            readOnly
            value={shareText}
            className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500 outline-none"
          />
          <button 
            onClick={handleCopy}
            className="absolute inset-y-2 right-2 px-4 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-amber-600 transition-all"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
        >
          {t('common.tryAgain')}
        </button>
      </div>
    </div>
  );
}
