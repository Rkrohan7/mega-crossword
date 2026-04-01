/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Ticket, Star, Zap, Shield, Check, ArrowRight, Sparkles, Crown, Gem } from 'lucide-react';
import CouponRedemption from './CouponRedemption';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export default function Subscription() {
  const { t } = useLanguage();
  const plans = [
    {
      name: t('subscription.plans.free.name'),
      price: "₹0",
      description: t('subscription.plans.free.desc'),
      icon: Sparkles,
      features: t('subscription.plans.free.features', { returnObjects: true }) as string[],
      buttonText: t('subscription.currentPlan'),
      current: true,
      color: "amber"
    },
    {
      name: t('subscription.plans.mega.name'),
      price: "₹499",
      description: t('subscription.plans.mega.desc'),
      icon: Crown,
      features: t('subscription.plans.mega.features', { returnObjects: true }) as string[],
      buttonText: t('subscription.upgradeNow'),
      highlight: true,
      color: "indigo"
    },
    {
      name: t('subscription.plans.pro.name'),
      price: "₹999",
      description: t('subscription.plans.pro.desc'),
      icon: Gem,
      features: t('subscription.plans.pro.features', { returnObjects: true }) as string[],
      buttonText: t('subscription.goPro'),
      color: "rose"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-24 pb-24">
      <div className="text-center space-y-6">
        <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter uppercase">{t('subscription.title')} <span className="text-amber-500">{t('subscription.subtitle')}</span></h2>
        <p className="text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed">
          {t('subscription.description')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {plans.map((plan) => (
          <div 
            key={plan.name}
            className={cn(
              "p-10 rounded-[60px] border transition-all duration-500 flex flex-col justify-between h-full relative group",
              plan.highlight 
                ? "bg-slate-900 text-white border-slate-800 shadow-[0_40px_80px_-15px_rgba(15,23,42,0.3)] scale-105 z-10" 
                : "bg-white text-slate-900 border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50"
            )}
          >
            {plan.highlight && (
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-8 py-2 rounded-full font-black text-sm tracking-widest uppercase shadow-xl shadow-amber-500/20">
                {t('subscription.mostPopular')}
              </div>
            )}
            
            <div>
              <div className={cn(
                "w-16 h-16 rounded-[24px] flex items-center justify-center mb-8 transition-transform group-hover:scale-110 duration-500",
                plan.highlight ? "bg-white/10 text-amber-500 backdrop-blur-md" : "bg-slate-50 text-slate-900"
              )}>
                <plan.icon className="w-8 h-8" />
              </div>
              
              <h3 className="text-3xl font-black mb-2 tracking-tight uppercase">{plan.name}</h3>
              <p className={cn(
                "text-lg mb-8 leading-relaxed",
                plan.highlight ? "text-slate-400" : "text-slate-500"
              )}>
                {plan.description}
              </p>
              
              <div className="flex items-baseline gap-2 mb-10">
                <span className="text-6xl font-black tracking-tighter">{plan.price}</span>
                <span className={cn(
                  "text-lg font-medium",
                  plan.highlight ? "text-slate-500" : "text-slate-400"
                )}>/ {t('subscription.lifetime')}</span>
              </div>
              
              <div className="h-px w-full bg-current opacity-10 mb-10" />
              
              <ul className="space-y-5 mb-12">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-4 text-lg font-medium">
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                      plan.highlight ? "bg-amber-500/20 text-amber-500" : "bg-slate-100 text-slate-900"
                    )}>
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <button className={cn(
              "w-full py-6 rounded-[32px] font-black text-xl flex items-center justify-center gap-3 transition-all group/btn",
              plan.highlight 
                ? "bg-amber-500 hover:bg-amber-600 text-white shadow-2xl shadow-amber-500/20" 
                : plan.current 
                  ? "bg-slate-100 text-slate-400 cursor-default" 
                  : "bg-slate-900 hover:bg-slate-800 text-white shadow-2xl shadow-slate-900/20"
            )}>
              {plan.buttonText}
              {!plan.current && <ArrowRight className="w-6 h-6 group-hover/btn:translate-x-1 transition-transform" />}
            </button>
          </div>
        ))}
      </div>

      {/* Coupons Section */}
      <div className="max-w-3xl mx-auto w-full pt-12">
        <div className="bg-slate-50 rounded-[60px] p-12 md:p-16 border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="relative z-10 space-y-10">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-white rounded-[24px] flex items-center justify-center mx-auto text-amber-500 shadow-xl shadow-amber-500/5 mb-6">
                <Ticket className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase">{t('subscription.haveCoupon')}</h3>
              <p className="text-slate-500 text-lg">{t('subscription.couponDesc')}</p>
            </div>
            <CouponRedemption onRedeem={async (code) => {
              // Simulated redemption logic
              await new Promise(resolve => setTimeout(resolve, 1500));
              if (code === 'MEGA100') return;
              throw new Error('Invalid code');
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}
