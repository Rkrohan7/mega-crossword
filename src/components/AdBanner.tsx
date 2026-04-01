/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Megaphone, ExternalLink } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function AdBanner() {
  const { t } = useLanguage();
  return (
    <div className="w-full bg-slate-50 border-y border-slate-100 py-4 px-8 flex items-center justify-center gap-8 text-slate-400">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest border border-slate-200 px-2 py-0.5 rounded">
        <Megaphone className="w-3 h-3" />
        {t('adBanner.adTitle')}
      </div>
      <div className="flex items-center gap-6 overflow-hidden">
        <div className="flex items-center gap-2 whitespace-nowrap hover:text-slate-600 transition-colors cursor-pointer group">
          <span className="text-sm font-medium">{t('subscription.plans.mega.name')} - {t('subscription.plans.mega.desc')}</span>
          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
        </div>
        <div className="h-4 w-px bg-slate-200" />
        <div className="flex items-center gap-2 whitespace-nowrap hover:text-slate-600 transition-colors cursor-pointer group">
          <span className="text-sm font-medium">{t('adBanner.goPro')}</span>
          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
        </div>
      </div>
    </div>
  );
}
