/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutGrid, Trophy, User, Settings, LogOut, Menu, X, 
  FileText, PlayCircle, Book, HelpCircle, CreditCard, 
  PlusCircle, Search, Bell, ChevronDown, Sparkles, LogIn
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useFirebase } from '../FirebaseProvider';
import { useLanguage } from '../contexts/LanguageContext';
import { auth, googleProvider, signInWithPopup, signOut } from '../firebase';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default React.memo(function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { user, profile, loading } = useFirebase();
  const { language, setLanguage, t } = useLanguage();

  React.useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 10);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = () => {
    setActiveTab('auth');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const mainNav = [
    { id: 'home', label: t('common.home'), icon: LayoutGrid },
    { id: 'solve', label: t('common.solve'), icon: Sparkles },
    { id: 'others', label: t('common.community'), icon: Book },
    { id: 'leaderboard', label: t('common.leaderboard'), icon: Trophy },
  ];

  const toolsNav = [
    { id: 'create', label: t('common.create'), icon: PlusCircle },
    { id: 'my-crosswords', label: t('common.myCrosswords'), icon: LayoutGrid },
    { id: 'dictionary', label: t('common.dictionary'), icon: Book },
    { id: 'tutorial', label: t('common.tutorial'), icon: PlayCircle },
  ];

  const supportNav = [
    { id: 'rules', label: t('common.rules'), icon: FileText },
    { id: 'faqs', label: t('common.faqs'), icon: HelpCircle },
    { id: 'subscription', label: t('common.subscription'), icon: CreditCard },
  ];

  return (
    <nav className={cn(
      "sticky top-0 z-50 transition-all duration-500",
      isScrolled 
        ? "bg-white/80 backdrop-blur-2xl border-b border-slate-200/50 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)]" 
        : "bg-white border-b border-slate-100 py-3 md:py-4"
    )}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex justify-between items-center h-14 md:h-16">
          {/* Logo */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 md:gap-3 cursor-pointer group shrink-0"
            onClick={() => setActiveTab('home')}
          >
            <div className="w-9 h-9 md:w-12 md:h-12 bg-slate-900 rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-900/20 group-hover:rotate-6 transition-all duration-500">
              <LayoutGrid className="w-5 h-5 md:w-7 md:h-7 text-white" />
            </div>
            <span className="text-lg md:text-2xl font-black text-slate-900 tracking-tighter leading-none">
              {t('common.mega')}<br />
              <span className="text-amber-500">{t('common.crossword')}</span>
            </span>
          </motion.div>

          {/* Desktop Nav - Centered */}
          <div className="hidden xl:flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-[24px] border border-slate-200/50">
            {mainNav.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "px-6 py-2.5 rounded-[18px] text-[11px] font-black transition-all flex items-center gap-2.5 uppercase tracking-[0.15em] relative overflow-hidden group",
                  activeTab === item.id
                    ? "bg-white text-slate-900 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 ring-slate-200"
                    : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                )}
              >
                <item.icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", activeTab === item.id ? "text-amber-500" : "text-slate-400")} />
                {item.label}
                {activeTab === item.id && (
                  <motion.div 
                    layoutId="nav-glow"
                    className="absolute inset-0 bg-amber-500/5 pointer-events-none"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Selector - Modern Pill */}
            <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/50">
              <button
                onClick={() => setLanguage('en')}
                className={cn(
                  "px-3 md:px-4 py-2 rounded-xl text-[10px] font-black transition-all uppercase tracking-widest",
                  language === 'en' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                )}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('mr')}
                className={cn(
                  "px-3 md:px-4 py-2 rounded-xl text-[10px] font-black transition-all uppercase tracking-widest",
                  language === 'mr' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                )}
              >
                मराठी
              </button>
            </div>

            <div className="flex items-center gap-1.5 px-3 border-x border-slate-200/60">
              <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all relative group">
                <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-amber-500 rounded-full border-2 border-white" />
              </button>
              <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all group">
                <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {loading ? (
                <div className="w-10 h-10 bg-slate-100 rounded-xl animate-pulse" />
              ) : user ? (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={cn(
                      "flex items-center gap-3 pl-2 pr-4 py-2 rounded-[22px] transition-all border-2 group",
                      activeTab === 'profile'
                        ? "bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-900/20"
                        : "bg-white border-slate-100 hover:border-slate-300"
                    )}
                  >
                    <div className="w-8 h-8 md:w-9 md:h-9 bg-slate-100 rounded-xl flex items-center justify-center text-slate-900 font-black overflow-hidden ring-2 ring-white/20">
                      {profile?.photoURL ? (
                        <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
                      ) : (
                        user?.displayName?.[0] || 'U'
                      )}
                    </div>
                    <div className="text-left hidden lg:block">
                      <div className={cn(
                        "text-[10px] font-black uppercase tracking-widest leading-none mb-1",
                        activeTab === 'profile' ? "text-white" : "text-slate-900"
                      )}>
                        {profile?.displayName || user?.displayName || t('common.profile')}
                      </div>
                      <div className={cn(
                        "text-[9px] font-bold uppercase tracking-widest leading-none",
                        activeTab === 'profile' ? "text-amber-400" : "text-amber-600"
                      )}>
                        {profile?.isAdmin ? t('common.adminRole') : t('common.megaSolver')}
                      </div>
                    </div>
                    <ChevronDown className={cn("w-4 h-4 transition-transform group-hover:translate-y-0.5", activeTab === 'profile' ? "text-white/40" : "text-slate-400")} />
                  </button>

                  {profile?.isAdmin && (
                    <button
                      onClick={() => setActiveTab('admin')}
                      className={cn(
                        "flex items-center gap-2.5 px-4 md:px-5 py-2.5 md:py-3 rounded-[22px] transition-all border-2 font-black text-[10px] uppercase tracking-[0.15em]",
                        activeTab === 'admin'
                          ? "bg-amber-500 border-amber-500 text-white shadow-xl shadow-amber-500/20"
                          : "bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:text-slate-900"
                      )}
                    >
                      <Settings className="w-4 h-4" />
                      <span className="hidden sm:inline">{t('common.adminRole')}</span>
                    </button>
                  )}

                  <button
                    onClick={handleLogout}
                    className="p-2.5 md:p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-100 group"
                    title={t('common.logout')}
                  >
                    <LogOut className="w-4 h-4 md:w-5 md:h-5 group-hover:-translate-x-0.5 transition-transform" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="px-6 md:px-8 py-3 md:py-3.5 bg-slate-900 text-white rounded-[22px] font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-3 hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20 active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  {t('common.signin')}
                </button>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="xl:hidden flex items-center gap-2 md:gap-3">
            <button className="p-2 md:p-2.5 text-slate-400 hover:bg-slate-100 rounded-xl transition-colors">
              <Search className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={cn(
                "p-2.5 md:p-3 rounded-xl md:rounded-2xl transition-all duration-300",
                isMenuOpen ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900 hover:bg-slate-200"
              )}
            >
              {isMenuOpen ? <X className="w-5 h-5 md:w-6 md:h-6" /> : <Menu className="w-5 h-5 md:w-6 md:h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[45] xl:hidden"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-50 xl:hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
                  <span className="text-xl font-black text-slate-900 tracking-tighter">
                    {t('common.mega')} <span className="text-amber-500">{t('common.crossword')}</span>
                  </span>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 bg-slate-100 text-slate-900 rounded-xl hover:bg-slate-200 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <div className="space-y-4">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">{t('common.mainMenu')}</div>
                  <div className="grid grid-cols-1 gap-2">
                    {mainNav.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setIsMenuOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-5 py-4 rounded-2xl text-sm font-black flex items-center gap-4 transition-all uppercase tracking-widest",
                          activeTab === item.id
                            ? "bg-slate-900 text-white shadow-xl shadow-slate-900/20"
                            : "text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-amber-400" : "text-slate-400")} />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">{t('common.toolsResources')}</div>
                  <div className="grid grid-cols-1 gap-2">
                    {profile?.isAdmin && (
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          setIsMenuOpen(false);
                        }}
                        className={cn(
                          "text-left px-5 py-4 rounded-2xl text-xs font-black flex items-center gap-3 transition-all uppercase tracking-widest border-2 bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-500/20",
                          activeTab === 'admin' ? "ring-4 ring-amber-500/20" : ""
                        )}
                      >
                        <Settings className="w-4 h-4" />
                        {t('common.adminRole')} Dashboard
                      </button>
                    )}
                    {[...toolsNav, ...supportNav].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setIsMenuOpen(false);
                        }}
                        className={cn(
                          "text-left px-5 py-4 rounded-2xl text-xs font-black flex items-center gap-3 transition-all uppercase tracking-widest border-2",
                          activeTab === item.id
                            ? "bg-slate-900 border-slate-900 text-white"
                            : "bg-white border-slate-100 text-slate-600"
                        )}
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">Language / भाषा</div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setLanguage('en')}
                      className={cn(
                        "p-4 rounded-2xl font-black uppercase tracking-widest text-xs border-2 transition-all",
                        language === 'en' ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-600"
                      )}
                    >
                      English
                    </button>
                    <button
                      onClick={() => setLanguage('mr')}
                      className={cn(
                        "p-4 rounded-2xl font-black uppercase tracking-widest text-xs border-2 transition-all",
                        language === 'mr' ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-600"
                      )}
                    >
                      मराठी
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                {user ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black overflow-hidden shadow-lg">
                        {profile?.photoURL ? (
                          <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
                        ) : (
                          user?.displayName?.[0] || 'U'
                        )}
                      </div>
                      <div>
                        <div className="text-base font-black text-slate-900 uppercase tracking-widest leading-none mb-1">
                          {profile?.displayName || user?.displayName || t('common.profile')}
                        </div>
                        <div className="text-[10px] font-bold text-amber-600 uppercase tracking-widest leading-none">
                          {profile?.isAdmin ? t('common.adminRole') : t('common.megaSolver')}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => {
                          setActiveTab('profile');
                          setIsMenuOpen(false);
                        }}
                        className="flex items-center justify-center gap-2 p-4 bg-white border border-slate-200 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 p-4 bg-red-50 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      handleLogin();
                      setIsMenuOpen(false);
                    }}
                    className="w-full p-5 bg-slate-900 text-white rounded-[24px] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 shadow-2xl shadow-slate-900/20"
                  >
                    <LogIn className="w-5 h-5" />
                    {t('common.signin')}
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
});
