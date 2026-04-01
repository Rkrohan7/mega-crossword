/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertCircle, X, Zap, Ticket, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface MistakeAlertProps {
  mistakes: number;
  onClose: () => void;
  onUnlock: () => void;
}

export default function MistakeAlert({ mistakes, onClose, onUnlock }: MistakeAlertProps) {
  const { t } = useLanguage();
  const isLocked = mistakes >= 3;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-900/20 border border-slate-100 text-center animate-in zoom-in-95 duration-300">
        <div className={cn(
          "w-20 h-20 rounded-[32px] flex items-center justify-center mx-auto mb-8",
          isLocked ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
        )}>
          {isLocked ? <AlertCircle className="w-10 h-10" /> : <X className="w-10 h-10" />}
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 mb-2">
          {isLocked ? t('mistakeAlert.cellLocked') : t('mistakeAlert.incorrectChar')}
        </h2>
        <p className="text-slate-500 mb-10 leading-relaxed">
          {isLocked 
            ? t('mistakeAlert.lockedMessage') 
            : t('mistakeAlert.incorrectMessage').replace('{count}', (3 - mistakes).toString())}
        </p>

        {isLocked ? (
          <div className="space-y-4">
            <button 
              onClick={onUnlock}
              className="w-full py-4 bg-amber-600 text-white rounded-2xl font-bold hover:bg-amber-700 transition-all shadow-xl shadow-amber-600/20 flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5" />
              {t('mistakeAlert.unlockPoints').replace('{points}', '50')}
            </button>
            <button 
              onClick={onUnlock}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
            >
              <Ticket className="w-5 h-5" />
              {t('mistakeAlert.useCoupon')}
            </button>
          </div>
        ) : (
          <button 
            onClick={onClose}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
          >
            {t('common.tryAgain')}
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
