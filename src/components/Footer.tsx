/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface FooterProps {
  onAction: (tab: string) => void;
}

export default React.memo(function Footer({ onAction }: FooterProps) {
  const { t } = useLanguage();
  const links = [
    { label: t('common.solve'), id: 'solve' },
    { label: t('common.leaderboard'), id: 'leaderboard' },
    { label: t('common.profile'), id: 'profile' },
    { label: t('common.rules'), id: 'rules' },
    { label: t('common.tutorial'), id: 'tutorial' },
    { label: t('common.dictionary'), id: 'dictionary' },
    { label: t('common.faqs'), id: 'faqs' },
    { label: t('common.subscription'), id: 'subscription' },
  ];

  return (
    <footer className="bg-slate-900 text-slate-400 py-24 px-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-2xl shadow-amber-500/20">
                {t('common.mega').charAt(0)}
              </div>
              <span className="text-2xl font-black text-white tracking-tighter uppercase">{t('common.mega')} {t('common.crossword')}</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">
              {t('footer.description')}
            </p>
            <div className="flex gap-4">
              <button className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all">
                <Facebook className="w-5 h-5" />
              </button>
              <button className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all">
                <Twitter className="w-5 h-5" />
              </button>
              <button className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all">
                <Instagram className="w-5 h-5" />
              </button>
              <button className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all">
                <Youtube className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">{t('common.quickLinks')}</h4>
            <ul className="grid grid-cols-2 gap-4 text-sm">
              {links.map((link) => (
                <li key={link.id}>
                  <button 
                    onClick={() => onAction(link.id)}
                    className="hover:text-amber-500 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">{t('common.company')}</h4>
            <ul className="space-y-4 text-sm">
              <li><button className="hover:text-amber-500 transition-colors">{t('common.aboutUs')}</button></li>
              <li><button className="hover:text-amber-500 transition-colors">{t('common.privacyPolicy')}</button></li>
              <li><button className="hover:text-amber-500 transition-colors">{t('common.termsOfService')}</button></li>
              <li><button className="hover:text-amber-500 transition-colors">{t('common.refundPolicy')}</button></li>
              <li><button className="hover:text-amber-500 transition-colors">{t('common.contactUs')}</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">{t('common.contactInfo')}</h4>
            <ul className="space-y-6 text-sm">
              <li className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-amber-500 shrink-0" />
                <span>support@megacrossword.com</span>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-amber-500 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-amber-500 shrink-0" />
                <span>Pune, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:row items-center justify-between gap-6 text-xs uppercase tracking-widest font-bold">
          <p>© 2026 {t('common.mega')} {t('common.crossword')}. {t('common.allRightsReserved')}</p>
          <div className="flex items-center gap-8">
            <button className="hover:text-white transition-colors">{t('common.privacyPolicy')}</button>
            <button className="hover:text-white transition-colors">{t('common.termsOfService')}</button>
            <button className="hover:text-white transition-colors">{t('common.cookiePolicy')}</button>
          </div>
        </div>
      </div>
    </footer>
  );
});
