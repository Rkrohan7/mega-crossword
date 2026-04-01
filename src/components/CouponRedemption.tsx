/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Ticket, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface CouponRedemptionProps {
  onRedeem: (code: string) => Promise<void>;
}

export default function CouponRedemption({ onRedeem }: CouponRedemptionProps) {
  const { t } = useLanguage();
  const [code, setCode] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setStatus('loading');
    try {
      await onRedeem(code);
      setStatus('success');
      setMessage(t('coupon.success'));
      setCode('');
    } catch (error) {
      setStatus('error');
      setMessage(t('coupon.error'));
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
          <Ticket className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">{t('coupon.title')}</h3>
          <p className="text-sm text-slate-500">{t('coupon.subtitle')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder={t('coupon.placeholder')}
            className={cn(
              "w-full py-4 px-6 bg-slate-50 border-2 rounded-2xl font-mono font-bold text-lg tracking-widest outline-none transition-all",
              status === 'error' ? "border-red-200 focus:border-red-500" : "border-slate-100 focus:border-amber-500"
            )}
            disabled={status === 'loading'}
          />
          <button
            type="submit"
            disabled={status === 'loading' || !code.trim()}
            className="absolute right-2 top-2 bottom-2 px-6 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {status === 'loading' ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {t('coupon.redeem')}
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {status === 'success' && (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 p-4 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{message}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{message}</p>
          </div>
        )}
      </form>

      <div className="mt-8 pt-8 border-t border-slate-50">
        <p className="text-xs text-slate-400 text-center leading-relaxed">
          {t('coupon.footer')}
        </p>
      </div>
    </div>
  );
}
