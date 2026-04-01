/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Settings, Users, LayoutGrid, FileText, Plus, Search, Trash2, Edit2, CheckCircle, AlertCircle, BarChart3, ShieldCheck, CheckCircle2, MoreVertical, Layout, Filter, ArrowUpRight, TrendingUp, Activity, Globe, Zap, Trophy, UserMinus, UserCheck, Eye, Download, Play, Share2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { db, doc, deleteDoc, updateDoc } from '../firebase';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface AdminDashboardProps {
  users: any[];
  crosswords: any[];
  onAction: (tab: string, data?: any) => void;
}

export default function AdminDashboard({ users, crosswords, onAction }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = React.useState<'stats' | 'users' | 'crosswords' | 'settings' | 'analytics'>('stats');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedUser, setSelectedUser] = React.useState<any | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState<string | null>(null);

  const toggleUserStatus = async (user: any) => {
    try {
      const newStatus = user.status === 'inactive' ? 'active' : 'inactive';
      await updateDoc(doc(db, 'users', user.uid), { status: newStatus });
    } catch (error) {
      console.error("Error toggling user status:", error);
    }
  };

  const deleteCrossword = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'crosswords', id));
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting crossword:", error);
    }
  };

  const shareAsPDF = async (crossword: any) => {
    try {
      const title = crossword.title || 'Untitled';
      const author = crossword.creatorName || crossword.authorName || 'Anonymous';
      
      // Create a hidden container for rendering the crossword
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '800px';
      container.style.backgroundColor = 'white';
      container.style.padding = '40px';
      container.style.fontFamily = 'Inter, sans-serif';

      const renderGrid = (gridData: any, lettersData: any, wordsData: any, isFilled: boolean) => {
        const grid = typeof gridData === 'string' ? JSON.parse(gridData) : gridData;
        const letters = typeof lettersData === 'string' ? JSON.parse(lettersData) : lettersData;
        const words = typeof wordsData === 'string' ? JSON.parse(wordsData) : wordsData;
        
        if (!grid || !grid.length) return '';

        const rows = grid.length;
        const cols = grid[0].length;

        return `
          <div style="display: grid; grid-template-columns: repeat(${cols}, 1fr); border: 2px solid #0f172a; width: fit-content; margin: 0 auto; background-color: #0f172a; gap: 1px;">
            ${grid.map((row: boolean[], r: number) => row.map((isWhite: boolean, c: number) => {
              const wordStart = words.find((w: any) => w.row === r && w.col === c);
              const letter = isFilled ? (letters?.[r]?.[c] || '') : '';
              return `
                <div style="width: 30px; height: 30px; background-color: ${isWhite ? 'white' : '#0f172a'}; position: relative; display: flex; align-items: center; justify-content: center;">
                  ${isWhite && wordStart ? `<span style="position: absolute; top: 1px; left: 1px; font-size: 8px; color: #64748b; font-weight: bold;">${wordStart.number || ''}</span>` : ''}
                  ${isWhite ? `<span style="font-size: 14px; font-weight: 900; color: #0f172a;">${letter}</span>` : ''}
                </div>
              `;
            }).join('')).join('')}
          </div>
        `;
      };

      const words = typeof (crossword.words || crossword.clues) === 'string' 
        ? JSON.parse(crossword.words || crossword.clues) 
        : (crossword.words || crossword.clues || []);

      const acrossClues = words.filter((w: any) => w.direction === 'across').sort((a: any, b: any) => (a.number || 0) - (b.number || 0));
      const downClues = words.filter((w: any) => w.direction === 'down').sort((a: any, b: any) => (a.number || 0) - (b.number || 0));

      // Page 1: Empty Grid + Clues
      container.innerHTML = `
        <div style="padding: 20px;">
          <h1 style="font-size: 32px; font-weight: 900; color: #0f172a; margin-bottom: 8px; text-align: center;">${title}</h1>
          <p style="font-size: 14px; font-weight: bold; color: #64748b; text-align: center; margin-bottom: 30px;">Author: ${author} | Difficulty: ${crossword.difficulty || 'Medium'}</p>
          
          <div style="margin-bottom: 40px;">
            ${renderGrid(crossword.grid, crossword.gridLetters, crossword.words || crossword.clues, false)}
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
            <div>
              <h3 style="font-size: 18px; font-weight: 900; color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-bottom: 16px;">ACROSS</h3>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${acrossClues.map((w: any) => `
                  <div style="font-size: 12px; color: #334155; line-height: 1.4;">
                    <span style="font-weight: 900; color: #0f172a; margin-right: 8px;">${w.number}.</span> ${w.clue}
                  </div>
                `).join('')}
              </div>
            </div>
            <div>
              <h3 style="font-size: 18px; font-weight: 900; color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-bottom: 16px;">DOWN</h3>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${downClues.map((w: any) => `
                  <div style="font-size: 12px; color: #334155; line-height: 1.4;">
                    <span style="font-weight: 900; color: #0f172a; margin-right: 8px;">${w.number}.</span> ${w.clue}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(container);
      const canvas1 = await html2canvas(container, { scale: 2 });
      const imgData1 = canvas1.toDataURL('image/png');

      // Page 2: Filled Grid + Answers
      container.innerHTML = `
        <div style="padding: 20px;">
          <h1 style="font-size: 32px; font-weight: 900; color: #0f172a; margin-bottom: 8px; text-align: center;">${title} (Solution)</h1>
          <p style="font-size: 14px; font-weight: bold; color: #64748b; text-align: center; margin-bottom: 30px;">Author: ${author}</p>
          
          <div style="margin-bottom: 40px;">
            ${renderGrid(crossword.grid, crossword.gridLetters, crossword.words || crossword.clues, true)}
          </div>

          <div style="background-color: #f8fafc; padding: 30px; border-radius: 24px; border: 1px solid #e2e8f0;">
            <h3 style="font-size: 18px; font-weight: 900; color: #0f172a; margin-bottom: 20px; text-align: center;">ANSWERS</h3>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
              ${words.sort((a: any, b: any) => (a.number || 0) - (b.number || 0)).map((w: any) => `
                <div style="font-size: 11px; color: #475569; font-weight: bold;">
                  <span style="color: #0f172a; font-weight: 900;">${w.number}.</span> ${w.word.toUpperCase()}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      const canvas2 = await html2canvas(container, { scale: 2 });
      const imgData2 = canvas2.toDataURL('image/png');
      document.body.removeChild(container);

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData1, 'PNG', 0, 0, pdfWidth, (canvas1.height * pdfWidth) / canvas1.width);
      pdf.addPage();
      pdf.addImage(imgData2, 'PNG', 0, 0, pdfWidth, (canvas2.height * pdfWidth) / canvas2.width);

      const fileName = `${title.replace(/\s+/g, '_')}_Crossword.pdf`;
      
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        const pdfBlob = pdf.output('blob');
        const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
        try {
          await navigator.share({
            files: [file],
            title: title,
            text: `Check out this crossword puzzle: ${title}`
          });
        } catch (err) {
          if ((err as Error).name !== 'AbortError') {
            pdf.save(fileName);
          }
        }
      } else {
        pdf.save(fileName);
      }
    } catch (error) {
      console.error("Error in shareAsPDF:", error);
    }
  };

  const exportToPDF = async (crossword: any) => {
    await shareAsPDF(crossword);
  };

  const stats = [
    { label: 'Total Users', value: users.length.toString(), change: '+12%', icon: Users, color: 'bg-blue-500' },
    { label: 'Active Today', value: (users.filter(u => u.status !== 'inactive').length || 0).toString(), change: '+5%', icon: Activity, color: 'bg-green-500' },
    { label: 'Crosswords', value: crosswords.length.toString(), change: '0%', icon: Layout, color: 'bg-amber-500' },
    { label: 'Total Solves', value: crosswords.reduce((acc, curr) => acc + (curr.solvedCount || 0), 0).toString(), change: '+18%', icon: Trophy, color: 'bg-rose-500' },
  ];

  const filteredUsers = (users || []).filter(user => {
    if (!user) return false;
    const query = (searchQuery || '').toLowerCase();
    return (user.loginName || '').toLowerCase().includes(query) || 
           (user.email || '').toLowerCase().includes(query);
  });

  const userCrosswords = selectedUser ? crosswords.filter(cw => (cw.creatorId || cw.authorId) === selectedUser.uid) : [];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 md:space-y-12 pb-24">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-1">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter uppercase">ADMIN <span className="text-amber-500">DASHBOARD</span></h2>
          <p className="text-base md:text-lg text-slate-500 font-medium tracking-tight">System control center and analytics.</p>
        </div>
        <div className="flex bg-slate-100 rounded-[24px] p-1.5 shadow-inner w-full lg:w-auto overflow-x-auto no-scrollbar">
          {(['stats', 'users', 'crosswords', 'analytics', 'settings'] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSelectedUser(null);
              }}
              className={cn(
                "px-4 md:px-8 py-3 rounded-[18px] font-black text-[10px] md:text-xs uppercase tracking-widest transition-all duration-300 flex items-center gap-2 whitespace-nowrap flex-1 lg:flex-none justify-center",
                activeTab === tab ? "bg-white text-slate-900 shadow-xl shadow-slate-200/50" : "text-slate-500 hover:text-slate-900"
              )}
            >
              {tab === 'stats' && <BarChart3 className="w-4 h-4" />}
              {tab === 'users' && <Users className="w-4 h-4" />}
              {tab === 'crosswords' && <Layout className="w-4 h-4" />}
              {tab === 'analytics' && <TrendingUp className="w-4 h-4" />}
              {tab === 'settings' && <Settings className="w-4 h-4" />}
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'stats' && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">System Overview</h3>
            <div className="flex gap-4">
              <button onClick={() => setActiveTab('analytics')} className="flex items-center gap-2 px-6 py-3 bg-amber-50 text-amber-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-amber-100 transition-all">
                <TrendingUp className="w-4 h-4" />
                Detailed Analytics
              </button>
              <button onClick={() => setActiveTab('users')} className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                <Users className="w-4 h-4" />
                Manage Users
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white p-10 rounded-[48px] border-2 border-slate-50 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all group">
                <div className={cn("w-16 h-16 rounded-[24px] flex items-center justify-center mb-8 transition-transform group-hover:scale-110 duration-500 text-white", stat.color)}>
                  <stat.icon className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                  <div className="flex items-end justify-between">
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                    <div className="flex items-center gap-1 text-green-500 font-black text-xs bg-green-50 px-2 py-1 rounded-lg">
                      <ArrowUpRight className="w-3 h-3" />
                      {stat.change}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-12 rounded-[60px] border-2 border-slate-50 shadow-sm">
              <div className="flex items-center justify-between mb-12">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Recent Activity</h3>
                <button className="text-xs font-black text-amber-500 uppercase tracking-widest hover:text-amber-600 transition-colors">View All Logs</button>
              </div>
              <div className="space-y-8">
                {[1, 2, 3, 4, 5].map((_, i) => (
                  <div key={i} className="flex items-center gap-6 p-6 hover:bg-slate-50 rounded-[32px] transition-all group">
                    <div className="w-14 h-14 bg-slate-100 rounded-[20px] flex items-center justify-center text-slate-400 group-hover:bg-amber-500 group-hover:text-white transition-all duration-500">
                      <Users className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-slate-900">New User Registered</p>
                      <p className="text-sm text-slate-500 font-medium">User <span className="text-slate-900 font-bold">#1240</span> joined the platform from Mumbai, India</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">2m ago</span>
                      <div className="w-2 h-2 bg-amber-500 rounded-full ml-auto" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-slate-900 p-12 rounded-[60px] text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                <h3 className="text-2xl font-black mb-10 tracking-tight uppercase relative z-10">System Health</h3>
                <div className="space-y-8 relative z-10">
                  {[
                    { label: 'API Server', status: 'Operational', color: 'bg-green-500' },
                    { label: 'Database', status: 'Operational', color: 'bg-green-500' },
                    { label: 'Storage', status: 'High Load', color: 'bg-amber-500' },
                    { label: 'CDN', status: 'Operational', color: 'bg-green-500' }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-3 h-3 rounded-full shadow-[0_0_12px_rgba(0,0,0,0.5)]", item.color)} />
                        <span className="text-lg font-bold text-slate-300">{item.label}</span>
                      </div>
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full",
                        item.color === 'bg-green-500' ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"
                      )}>{item.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-500 p-12 rounded-[60px] text-white">
                <Globe className="w-12 h-12 mb-8" />
                <h3 className="text-2xl font-black mb-4 tracking-tight uppercase">Global Traffic</h3>
                <p className="text-amber-100 font-medium mb-8">Most active solvers are currently from Maharashtra and Karnataka.</p>
                <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="w-3/4 h-full bg-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && !selectedUser && (
        <div className="bg-white rounded-[60px] border-2 border-slate-50 shadow-2xl shadow-slate-200/50 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="p-10 border-b-2 border-slate-50 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="relative w-full lg:w-[500px] group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-16 pr-8 py-5 bg-slate-50 border-2 border-transparent rounded-[24px] focus:bg-white focus:border-amber-500 outline-none transition-all text-lg font-bold"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User Profile</th>
                  <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Access Level</th>
                  <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Crosswords</th>
                  <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-50">
                {filteredUsers.map((user) => (
                  <tr key={user.uid} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-slate-100 rounded-[20px] flex items-center justify-center text-slate-900 font-black text-xl group-hover:scale-110 transition-transform duration-500">
                          {(user.loginName || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xl font-black text-slate-900 tracking-tight">{user.loginName || 'Unknown User'}</p>
                          <p className="text-sm text-slate-500 font-medium">{user.email || 'No Email'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      {user.isAdmin ? (
                        <div className="flex items-center gap-3 text-xs font-black text-amber-600 bg-amber-50 px-5 py-2 rounded-full w-fit uppercase tracking-widest">
                          <ShieldCheck className="w-4 h-4" />
                          Administrator
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 text-xs font-black text-slate-500 bg-slate-100 px-5 py-2 rounded-full w-fit uppercase tracking-widest">
                          <Users className="w-4 h-4" />
                          Standard User
                        </div>
                      )}
                    </td>
                    <td className="px-10 py-8">
                      {user.status === 'inactive' ? (
                        <div className="flex items-center gap-3 text-xs font-black text-red-600 bg-red-50 px-5 py-2 rounded-full w-fit uppercase tracking-widest">
                          <AlertCircle className="w-4 h-4" />
                          Inactive
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 text-xs font-black text-green-600 bg-green-50 px-5 py-2 rounded-full w-fit uppercase tracking-widest">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                          Active
                        </div>
                      )}
                    </td>
                    <td className="px-10 py-8">
                      <button 
                        onClick={() => setSelectedUser(user)}
                        className="flex items-center gap-2 text-xs font-black text-slate-900 hover:text-amber-500 transition-colors uppercase tracking-widest"
                      >
                        <LayoutGrid className="w-4 h-4" />
                        {crosswords.filter(cw => (cw.creatorId || cw.authorId) === user.uid).length} Created
                      </button>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <button 
                          onClick={() => toggleUserStatus(user)}
                          className={cn(
                            "p-4 rounded-[18px] transition-all shadow-sm border",
                            user.status === 'inactive' ? "bg-green-50 text-green-600 border-green-100 hover:bg-green-100" : "bg-red-50 text-red-600 border-red-100 hover:bg-red-100"
                          )}
                          title={user.status === 'inactive' ? "Activate User" : "Deactivate User"}
                        >
                          {user.status === 'inactive' ? <UserCheck className="w-5 h-5" /> : <UserMinus className="w-5 h-5" />}
                        </button>
                        <button className="p-4 bg-white rounded-[18px] text-slate-400 hover:text-slate-900 transition-all shadow-sm border border-slate-100">
                          <Edit2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="space-y-8 animate-in fade-in slide-in-from-left-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setSelectedUser(null)}
              className="flex items-center gap-2 text-xs font-black text-slate-500 hover:text-slate-900 uppercase tracking-widest transition-colors"
            >
              ← Back to Users
            </button>
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              Crosswords by <span className="text-amber-500">{selectedUser?.loginName || 'User'}</span>
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {userCrosswords.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-bold">This user hasn't created any crosswords yet.</p>
              </div>
            ) : (
              userCrosswords.map(cw => (
                <div key={cw.id} className="bg-white p-10 rounded-[48px] border-2 border-slate-50 shadow-sm hover:shadow-xl transition-all group">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-14 h-14 bg-amber-50 rounded-[20px] flex items-center justify-center text-amber-600">
                      <Layout className="w-7 h-7" />
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onAction('solve', cw)}
                        className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-amber-500 transition-all"
                        title="Solve"
                      >
                        <Play className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => exportToPDF(cw)}
                        className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-blue-500 transition-all"
                        title="Export PDF"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => shareAsPDF(cw)}
                        className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-green-500 transition-all"
                        title="Share PDF"
                      >
                        <Share2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="text-xl font-black text-slate-900 uppercase mb-2">{cw.title}</h4>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{cw.rows}x{cw.cols} • {cw.difficulty}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-12 rounded-[60px] border-2 border-slate-50 shadow-sm">
              <h3 className="text-2xl font-black text-slate-900 mb-10 uppercase tracking-tight">Difficulty Distribution</h3>
              <div className="space-y-6">
                {['Easy', 'Medium', 'Hard', 'Expert'].map(diff => {
                  const count = crosswords.filter(cw => cw.difficulty === diff).length;
                  const percentage = crosswords.length > 0 ? (count / crosswords.length) * 100 : 0;
                  return (
                    <div key={diff} className="space-y-2">
                      <div className="flex justify-between text-xs font-black uppercase tracking-widest">
                        <span className="text-slate-500">{diff}</span>
                        <span className="text-slate-900">{count} Puzzles ({Math.round(percentage)}%)</span>
                      </div>
                      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            diff === 'Easy' ? 'bg-green-500' : diff === 'Medium' ? 'bg-amber-500' : diff === 'Hard' ? 'bg-orange-500' : 'bg-rose-500'
                          )}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-12 rounded-[60px] border-2 border-slate-50 shadow-sm">
              <h3 className="text-2xl font-black text-slate-900 mb-10 uppercase tracking-tight">User Engagement</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="p-8 bg-slate-50 rounded-[40px] space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg Solves / Puzzle</p>
                  <p className="text-3xl font-black text-slate-900">
                    {crosswords.length > 0 ? (crosswords.reduce((acc, c) => acc + (c.solvedCount || 0), 0) / crosswords.length).toFixed(1) : 0}
                  </p>
                </div>
                <div className="p-8 bg-slate-50 rounded-[40px] space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active User Rate</p>
                  <p className="text-3xl font-black text-slate-900">
                    {users.length > 0 ? Math.round((users.filter(u => u.status !== 'inactive').length / users.length) * 100) : 0}%
                  </p>
                </div>
                <div className="p-8 bg-slate-50 rounded-[40px] space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Points Awarded</p>
                  <p className="text-3xl font-black text-slate-900">
                    {users.reduce((acc, u) => acc + (u.totalPoints || 0), 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-8 bg-slate-50 rounded-[40px] space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">New Users (30d)</p>
                  <p className="text-3xl font-black text-slate-900">+{Math.floor(users.length * 0.15)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'crosswords' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="bg-white p-12 rounded-[60px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center text-center gap-8 group hover:border-amber-500/50 transition-all duration-500">
            <div className="w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center text-slate-300 group-hover:bg-amber-500 group-hover:text-white transition-all duration-500 group-hover:rotate-12">
              <Plus className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase">NEW CROSSWORD</h4>
              <p className="text-lg text-slate-500 font-medium">Build a custom grid for the community.</p>
            </div>
            <button 
              onClick={() => onAction('create')}
              className="px-10 py-5 bg-slate-900 text-white rounded-[24px] font-black text-lg hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20"
            >
              START BUILDER
            </button>
          </div>
          
          {crosswords.map((cw) => (
            <div key={cw.id} className="bg-white p-12 rounded-[60px] border-2 border-slate-50 shadow-sm group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <div className="flex items-center justify-between mb-10 relative z-10">
                <div className="w-16 h-16 bg-amber-50 rounded-[24px] flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform duration-500">
                  <Layout className="w-8 h-8" />
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onAction('solve', cw)}
                    className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-amber-500 transition-all"
                    title="Solve"
                  >
                    <Play className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => exportToPDF(cw)}
                    className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-blue-500 transition-all"
                    title="Export PDF"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => shareAsPDF(cw)}
                    className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-green-500 transition-all"
                    title="Share PDF"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => onAction('edit', cw)}
                    className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-all"
                    title="Edit"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setShowDeleteConfirm(cw.id)}
                    className="p-3 hover:bg-red-50 rounded-2xl text-red-400 transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="space-y-2 mb-10 relative z-10">
                <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase line-clamp-1">{cw.title}</h4>
                <div className="flex items-center gap-3">
                  <span className="px-4 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest">
                    {cw.rows || (typeof cw.grid === 'string' ? JSON.parse(cw.grid).length : cw.grid?.length || 0)}x{cw.cols || (typeof cw.grid === 'string' ? JSON.parse(cw.grid)[0]?.length : cw.grid?.[0]?.length || 0)} Grid
                  </span>
                  <span className="px-4 py-1 bg-amber-100 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                    {cw.difficulty || 'Medium'}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-10 border-t-2 border-slate-50 relative z-10">
                <div className="flex flex-col">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Author</p>
                  <p className="text-sm font-bold text-slate-900">{cw.creatorName || cw.authorName || 'Anonymous'}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-slate-900">{cw.solvedCount || 0}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Solves</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-3xl bg-white p-16 rounded-[60px] border-2 border-slate-50 shadow-2xl shadow-slate-200/50 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-6 mb-16">
            <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center text-white">
              <Settings className="w-8 h-8" />
            </div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase">System Settings</h3>
          </div>
          
          <div className="space-y-12">
            {[
              { label: 'Maintenance Mode', desc: 'Disable access for non-admin users.', active: false, icon: Zap },
              { label: 'User Registration', desc: 'Allow new users to sign up.', active: true, icon: Users },
              { label: 'Email Notifications', desc: 'Send system updates to users.', active: true, icon: Globe },
              { label: 'Public Leaderboard', desc: 'Make rankings visible to everyone.', active: true, icon: Trophy }
            ].map((setting, i) => (
              <div key={i} className="flex items-center justify-between group p-6 hover:bg-slate-50 rounded-[32px] transition-all">
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-12 h-12 rounded-[16px] flex items-center justify-center transition-all duration-500",
                    setting.active ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    <setting.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-slate-900 tracking-tight">{setting.label}</p>
                    <p className="text-sm text-slate-500 font-medium">{setting.desc}</p>
                  </div>
                </div>
                <button className={cn(
                  "w-16 h-8 rounded-full relative transition-all duration-500 p-1.5",
                  setting.active ? "bg-amber-500 shadow-lg shadow-amber-500/20" : "bg-slate-200"
                )}>
                  <div className={cn(
                    "w-5 h-5 bg-white rounded-full transition-all duration-500 shadow-sm",
                    setting.active ? "translate-x-8" : "translate-x-0"
                  )} />
                </button>
              </div>
            ))}
            
            <div className="pt-12 border-t-2 border-slate-50">
              <button className="w-full py-6 bg-slate-900 text-white rounded-[24px] font-black text-xl hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20 uppercase tracking-widest">
                SAVE SYSTEM CHANGES
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white rounded-[48px] p-12 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-red-50 rounded-[32px] flex items-center justify-center text-red-500 mb-8 mx-auto">
              <Trash2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 text-center uppercase mb-4 tracking-tight">Delete Crossword?</h3>
            <p className="text-slate-500 text-center font-medium mb-10">This action cannot be undone. The crossword will be permanently removed from the database.</p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-5 bg-slate-100 text-slate-900 rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteCrossword(showDeleteConfirm)}
                className="flex-1 py-5 bg-red-500 text-white rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
