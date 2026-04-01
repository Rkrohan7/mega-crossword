/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Globe, LayoutGrid, User, Star, ArrowRight, Search, Filter, Users, PlusCircle, Loader2, Share2, Download } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';
import { db, collection, getDocs, query, orderBy, limit } from '../firebase';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface CrosswordItem {
  id: string;
  title: string;
  creatorName: string;
  difficulty: string;
  grid: string;
  clues: string;
  solvedCount: number;
  createdAt: string;
}

interface OtherCrosswordsProps {
  onSolve: (id: string) => void;
}

export default function OtherCrosswords({ onSolve }: OtherCrosswordsProps) {
  const { t } = useLanguage();
  const [puzzles, setPuzzles] = React.useState<CrosswordItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchPuzzles = async () => {
      try {
        const q = query(collection(db, 'crosswords'), orderBy('createdAt', 'desc'), limit(20));
        const querySnapshot = await getDocs(q);
        const fetchedPuzzles: CrosswordItem[] = [];
        querySnapshot.forEach((doc) => {
          fetchedPuzzles.push({ id: doc.id, ...doc.data() } as CrosswordItem);
        });
        setPuzzles(fetchedPuzzles);
      } catch (error) {
        console.error("Error fetching puzzles:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPuzzles();
  }, []);

  const getCellCount = (gridStr: string) => {
    try {
      const grid = JSON.parse(gridStr);
      return grid.flat().filter((cell: boolean) => cell).length;
    } catch (e) {
      return 0;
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
          <p style="font-size: 14px; font-weight: bold; color: #64748b; text-align: center; margin-bottom: 30px;">${t('pdf.author')}: ${author} | ${t('pdf.difficulty')}: ${crossword.difficulty || 'Medium'}</p>
          
          <div style="margin-bottom: 40px;">
            ${renderGrid(crossword.grid, crossword.gridLetters, crossword.words || crossword.clues, false)}
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
            <div>
              <h3 style="font-size: 18px; font-weight: 900; color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-bottom: 16px;">${t('pdf.across')}</h3>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${acrossClues.map((w: any) => `
                  <div style="font-size: 12px; color: #334155; line-height: 1.4;">
                    <span style="font-weight: 900; color: #0f172a; margin-right: 8px;">${w.number}.</span> ${w.clue}
                  </div>
                `).join('')}
              </div>
            </div>
            <div>
              <h3 style="font-size: 18px; font-weight: 900; color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-bottom: 16px;">${t('pdf.down')}</h3>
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
          <h1 style="font-size: 32px; font-weight: 900; color: #0f172a; margin-bottom: 8px; text-align: center;">${title} (${t('pdf.solution')})</h1>
          <p style="font-size: 14px; font-weight: bold; color: #64748b; text-align: center; margin-bottom: 30px;">${t('pdf.author')}: ${author}</p>
          
          <div style="margin-bottom: 40px;">
            ${renderGrid(crossword.grid, crossword.gridLetters, crossword.words || crossword.clues, true)}
          </div>

          <div style="background-color: #f8fafc; padding: 30px; border-radius: 24px; border: 1px solid #e2e8f0;">
            <h3 style="font-size: 18px; font-weight: 900; color: #0f172a; margin-bottom: 20px; text-align: center;">${t('pdf.answers')}</h3>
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

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-16 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">{t('otherCrosswords.title')} <span className="text-amber-500">{t('otherCrosswords.subtitle')}</span></h2>
          <p className="text-slate-500 mt-2 font-medium">{t('otherCrosswords.description')}</p>
        </div>
        <div className="flex gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
            <input
              type="text"
              placeholder={t('otherCrosswords.searchPlaceholder')}
              className="pl-12 pr-6 py-4 bg-white border-2 border-slate-100 rounded-[24px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-sm w-full md:w-80 font-bold"
            />
          </div>
          <button className="p-4 bg-white border-2 border-slate-100 rounded-[24px] text-slate-600 hover:bg-slate-50 hover:border-slate-200 transition-all shadow-sm">
            <Filter className="w-6 h-6" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{t('common.loading')}</p>
        </div>
      ) : puzzles.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
          <Globe className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-black text-slate-900 mb-2">No puzzles found</h3>
          <p className="text-slate-500">Be the first to create and publish a crossword!</p>
        </div>
      ) : (
        <>
          {/* Featured Section (First puzzle) */}
          <div className="bg-amber-50 rounded-[60px] p-12 border-4 border-white shadow-2xl shadow-amber-200/50 relative overflow-hidden flex flex-col lg:flex-row items-center gap-12">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/30 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="w-full lg:w-1/2 relative z-10">
              <span className="inline-flex items-center px-4 py-1.5 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full mb-6 shadow-lg shadow-amber-500/20">
                {t('otherCrosswords.featured')}
              </span>
              <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tight leading-tight">{puzzles[0].title}</h3>
              <p className="text-lg text-slate-600 mb-8 font-medium leading-relaxed">
                Created by {puzzles[0].creatorName}. A challenging puzzle with {getCellCount(puzzles[0].grid)} cells.
              </p>
              <div className="flex flex-wrap gap-6 mb-10">
                <div className="flex items-center gap-2 text-sm font-black text-slate-500 uppercase tracking-widest">
                  <LayoutGrid className="w-5 h-5 text-amber-600" /> {getCellCount(puzzles[0].grid)} {t('otherCrosswords.cells')}
                </div>
                <div className="flex items-center gap-2 text-sm font-black text-slate-500 uppercase tracking-widest">
                  <Star className="w-5 h-5 text-amber-600 fill-current" /> 5.0 {t('leaderboard.rank')}
                </div>
                <div className="flex items-center gap-2 text-sm font-black text-slate-500 uppercase tracking-widest">
                  <Users className="w-5 h-5 text-amber-600" /> {puzzles[0].solvedCount} {t('otherCrosswords.plays')}
                </div>
              </div>
              <button 
                onClick={() => onSolve(puzzles[0].id)}
                className="px-10 py-5 bg-slate-900 text-white rounded-[24px] font-black hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20 flex items-center gap-3 group"
              >
                {t('common.startSolving')} <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="w-full lg:w-1/2 aspect-video bg-white rounded-[40px] shadow-2xl border-8 border-white overflow-hidden relative group cursor-pointer">
              <div className="absolute inset-0 bg-slate-900/5 group-hover:bg-transparent transition-colors duration-500" />
              <div className="grid grid-cols-12 gap-1 p-4 opacity-20">
                {Array.from({ length: 144 }).map((_, i) => (
                  <div key={i} className="aspect-square border border-slate-900 rounded-sm" />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-amber-500/40 group-hover:scale-110 transition-transform">
                  <LayoutGrid className="w-10 h-10" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {puzzles.slice(1).map((puzzle) => (
              <div 
                key={puzzle.id}
                className="group bg-white rounded-[48px] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 overflow-hidden flex flex-col"
              >
                <div className="aspect-square bg-slate-50 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
                    <div className="grid grid-cols-8 gap-1 p-2">
                      {Array.from({ length: 64 }).map((_, i) => (
                        <div key={i} className="aspect-square border border-slate-900 rounded-sm" />
                      ))}
                    </div>
                  </div>
                  <LayoutGrid className="w-20 h-20 text-slate-200 group-hover:scale-110 group-hover:text-amber-200 transition-all duration-500" />
                  <div className="absolute top-6 right-6 flex gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        shareAsPDF(puzzle);
                      }}
                      className="p-3 bg-white/90 backdrop-blur-md rounded-2xl text-slate-600 hover:text-green-600 hover:bg-white transition-all shadow-sm border border-white/50"
                      title="Share PDF"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <div className="px-4 py-1.5 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-slate-600 uppercase tracking-widest border border-white/50 shadow-sm">
                      {puzzle.difficulty}
                    </div>
                  </div>
                </div>
                <div className="p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 mb-3 group-hover:text-amber-600 transition-colors leading-tight line-clamp-2">{puzzle.title}</h3>
                    <div className="flex items-center gap-3 text-sm font-semibold text-slate-400 mb-6">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      {puzzle.creatorName}
                    </div>
                    <div className="flex items-center justify-between text-xs font-black text-slate-400 mb-8 uppercase tracking-widest">
                      <span className="flex items-center gap-2">
                        <LayoutGrid className="w-4 h-4 text-slate-300" /> {getCellCount(puzzle.grid)} {t('otherCrosswords.cells')}
                      </span>
                      <span className="flex items-center gap-2 text-amber-500">
                        <Star className="w-4 h-4 fill-current" /> 5.0
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => onSolve(puzzle.id)}
                    className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all group-hover:gap-4 shadow-xl shadow-slate-900/10"
                  >
                    {t('common.startSolving')} <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="bg-slate-900 rounded-[60px] p-16 md:p-24 text-center text-white relative overflow-hidden shadow-2xl shadow-slate-900/40">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-10">
          <div className="w-24 h-24 bg-white/10 rounded-[40px] flex items-center justify-center mx-auto shadow-inner">
            <PlusCircle className="w-12 h-12 text-amber-400" />
          </div>
          <h3 className="text-4xl font-black tracking-tight">{t('otherCrosswords.createTitle')}</h3>
          <p className="text-lg text-slate-400 font-medium leading-relaxed">
            {t('otherCrosswords.createDescription')}
          </p>
          <button className="px-12 py-6 bg-amber-500 text-white rounded-[24px] font-black hover:bg-amber-600 transition-all shadow-2xl shadow-amber-500/40 flex items-center gap-3 mx-auto group">
            {t('otherCrosswords.openBuilder')} <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

