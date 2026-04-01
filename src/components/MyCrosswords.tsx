/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LayoutGrid, User, Star, ArrowRight, Search, Filter, Users, PlusCircle, Loader2, Trash2, Edit2, Share2, Download, FileText } from 'lucide-react';
import { cn, splitMarathiText } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';
import { db, collection, getDocs, query, where, deleteDoc, doc } from '../firebase';
import { useFirebase } from '../FirebaseProvider';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface CrosswordItem {
  id: string;
  title: string;
  creatorName: string;
  creatorId: string;
  difficulty: string;
  grid: string;
  gridLetters: string;
  clues: string;
  words: string;
  solvedCount: number;
  createdAt: string;
}

interface MyCrosswordsProps {
  onSolve: (cw: any) => void;
  onEdit: (cw: any) => void;
  onAction: (tab: string) => void;
}

export default function MyCrosswords({ onSolve, onEdit, onAction }: MyCrosswordsProps) {
  const { t, language } = useLanguage();
  const { user } = useFirebase();
  const [puzzles, setPuzzles] = React.useState<CrosswordItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');

  const fetchPuzzles = React.useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, 'crosswords'), 
        where('creatorId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const fetchedPuzzles: CrosswordItem[] = [];
      querySnapshot.forEach((doc) => {
        fetchedPuzzles.push({ id: doc.id, ...doc.data() } as CrosswordItem);
      });
      // Sort in memory to avoid composite index requirement
      fetchedPuzzles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPuzzles(fetchedPuzzles);
    } catch (error) {
      console.error("Error fetching my puzzles:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    fetchPuzzles();
  }, [fetchPuzzles]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this crossword?')) return;
    try {
      await deleteDoc(doc(db, 'crosswords', id));
      setPuzzles(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Error deleting crossword:", error);
    }
  };

  const getCellCount = (gridData: any) => {
    try {
      const grid = typeof gridData === 'string' ? JSON.parse(gridData) : gridData;
      if (!Array.isArray(grid)) return 0;
      return grid.flat().filter((cell: boolean) => cell).length;
    } catch (e) {
      return 0;
    }
  };

  const getWordCount = (cluesData: any) => {
    try {
      const clues = typeof cluesData === 'string' ? JSON.parse(cluesData) : cluesData;
      return Array.isArray(clues) ? clues.length : 0;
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
      container.style.fontFamily = "'Inter', sans-serif";
      document.body.appendChild(container);

      const renderGrid = (filled: boolean) => {
        const grid = typeof crossword.grid === 'string' ? JSON.parse(crossword.grid) : crossword.grid;
        const gridLetters = typeof crossword.gridLetters === 'string' ? JSON.parse(crossword.gridLetters) : crossword.gridLetters;
        const words = typeof (crossword.words || crossword.clues) === 'string' 
          ? JSON.parse(crossword.words || crossword.clues) 
          : (crossword.words || crossword.clues || []);
        
        if (!grid || !grid.length) return '';

        const rows = grid.length;
        const cols = grid[0].length;
        
        return `
          <div style="display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 1px; background-color: #1e293b; border: 2px solid #1e293b; margin: 20px 0;">
            ${grid.map((row: any[], r: number) => row.map((cell: boolean, c: number) => {
              if (cell) {
                const wordStart = words.find((w: any) => w.row === r && w.col === c);
                const letter = filled && gridLetters && gridLetters[r] && gridLetters[r][c] ? gridLetters[r][c] : '';
                return `
                  <div style="background-color: white; aspect-ratio: 1; position: relative; display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: bold; color: black;">
                    ${wordStart && wordStart.number ? `<span style="position: absolute; top: 2px; left: 2px; font-size: 8px; color: #64748b;">${wordStart.number}</span>` : ''}
                    ${letter}
                  </div>
                `;
              } else {
                return `<div style="background-color: #1e293b; aspect-ratio: 1;"></div>`;
              }
            }).join('')).join('')}
          </div>
        `;
      };

      const words = typeof (crossword.words || crossword.clues) === 'string' 
        ? JSON.parse(crossword.words || crossword.clues) 
        : (crossword.words || crossword.clues || []);
      const acrossClues = words.filter((w: any) => w.direction === 'across');
      const downClues = words.filter((w: any) => w.direction === 'down');

      // Page 1: Empty Grid & Clues
      container.innerHTML = `
        <div style="color: #0f172a;">
          <h1 style="font-size: 32px; font-weight: 900; margin-bottom: 8px; text-transform: uppercase;">${title}</h1>
          <p style="font-size: 14px; color: #64748b; margin-bottom: 24px;">${t('pdf.difficulty')}: ${crossword.difficulty || 'Medium'} | ${t('pdf.author')}: ${author}</p>
          
          <h2 style="font-size: 20px; font-weight: 800; margin-top: 32px;">${t('pdf.puzzleEmpty')}</h2>
          ${renderGrid(false)}
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px;">
            <div>
              <h3 style="font-size: 16px; font-weight: 800; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 16px;">${t('pdf.across')}</h3>
              <ul style="list-style: none; padding: 0; margin: 0; font-size: 12px; color: #334155;">
                ${acrossClues.map((w: any) => `<li style="margin-bottom: 8px;"><strong>${w.number}.</strong> ${w.clue}</li>`).join('')}
              </ul>
            </div>
            <div>
              <h3 style="font-size: 16px; font-weight: 800; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 16px;">${t('pdf.down')}</h3>
              <ul style="list-style: none; padding: 0; margin: 0; font-size: 12px; color: #334155;">
                ${downClues.map((w: any) => `<li style="margin-bottom: 8px;"><strong>${w.number}.</strong> ${w.clue}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      `;

      const canvas1 = await html2canvas(container, { scale: 2 });
      const imgData1 = canvas1.toDataURL('image/png');
      
      // Page 2: Filled Grid & Answers
      container.innerHTML = `
        <div style="color: #0f172a;">
          <h1 style="font-size: 32px; font-weight: 900; margin-bottom: 8px; text-transform: uppercase;">${title} - ${t('pdf.solution')}</h1>
          <p style="font-size: 14px; color: #64748b; margin-bottom: 24px;">${t('pdf.author')}: ${author}</p>
          
          <h2 style="font-size: 20px; font-weight: 800; margin-top: 32px;">${t('pdf.solutionFilled')}</h2>
          ${renderGrid(true)}
          
          <h2 style="font-size: 20px; font-weight: 800; margin-top: 40px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">${t('pdf.answers')}</h2>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 20px; font-size: 12px; color: #334155;">
            ${words.map((w: any) => `<div><strong>${w.number} ${(t(`pdf.${w.direction || 'across'}`)).toUpperCase()}:</strong> ${w.word}</div>`).join('')}
          </div>
        </div>
      `;

      const canvas2 = await html2canvas(container, { scale: 2 });
      const imgData2 = canvas2.toDataURL('image/png');

      document.body.removeChild(container);

      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      const imgWidth = pageWidth - 40;
      const imgHeight1 = (canvas1.height * imgWidth) / canvas1.width;
      const imgHeight2 = (canvas2.height * imgWidth) / canvas2.width;

      doc.addImage(imgData1, 'PNG', 20, 20, imgWidth, imgHeight1);
      
      doc.addPage();
      doc.addImage(imgData2, 'PNG', 20, 20, imgWidth, imgHeight2);

      const fileName = `${title.replace(/\s+/g, '_')}_Crossword.pdf`;
      const pdfBlob = doc.output('blob');
      const file = new File([pdfBlob], fileName, { type: 'application/pdf' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: title,
            text: `Check out this crossword: ${title}`
          });
        } catch (error) {
          if ((error as any).name !== 'AbortError') {
            console.error('Error sharing:', error);
            doc.save(fileName);
          }
        }
      } else {
        doc.save(fileName);
      }
    } catch (error) {
      console.error("Error in shareAsPDF:", error);
    }
  };

  const filteredPuzzles = puzzles.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-16 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">
            My <span className="text-amber-500">Crosswords</span>
            <span className="ml-4 text-xl text-amber-500 bg-amber-50 px-4 py-1 rounded-full align-middle">
              {puzzles.length}
            </span>
          </h2>
          <p className="text-slate-500 mt-2 font-medium">Manage and play the puzzles you've created.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
            <input
              type="text"
              placeholder={t('otherCrosswords.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-6 py-4 bg-white border-2 border-slate-100 rounded-[24px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-sm w-full md:w-80 font-bold"
            />
          </div>
          <button 
            onClick={() => onAction('create')}
            className="flex items-center gap-2 px-6 py-4 bg-amber-500 text-white rounded-[24px] font-black hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden sm:inline">New Puzzle</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{t('common.loading')}</p>
        </div>
      ) : filteredPuzzles.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
          <LayoutGrid className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-black text-slate-900 mb-2">No puzzles found</h3>
          <p className="text-slate-500">You haven't created any puzzles yet. Start building one now!</p>
          <button 
            onClick={() => onAction('create')}
            className="mt-8 px-8 py-4 bg-slate-900 text-white rounded-[24px] font-black hover:bg-slate-800 transition-all"
          >
            Create Your First Crossword
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredPuzzles.map((puzzle) => (
            <div 
              key={puzzle.id}
              className="group bg-white rounded-[48px] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-slate-50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
                  <div className="grid grid-cols-12 gap-1 p-2">
                    {Array.from({ length: 48 }).map((_, i) => (
                      <div key={i} className="aspect-square border border-slate-900 rounded-sm" />
                    ))}
                  </div>
                </div>
                <LayoutGrid className="w-16 h-16 text-slate-200 group-hover:scale-110 group-hover:text-amber-200 transition-all duration-500" />
                <div className="absolute top-6 right-6 flex gap-2">
                  <button 
                    onClick={() => shareAsPDF(puzzle)}
                    className="p-3 bg-white/90 backdrop-blur-md rounded-2xl text-slate-600 hover:text-green-600 hover:bg-white transition-all shadow-sm border border-white/50"
                    title="Share PDF"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onEdit(puzzle)}
                    className="p-3 bg-white/90 backdrop-blur-md rounded-2xl text-slate-600 hover:text-amber-600 hover:bg-white transition-all shadow-sm border border-white/50"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(puzzle.id)}
                    className="p-3 bg-white/90 backdrop-blur-md rounded-2xl text-slate-600 hover:text-red-600 hover:bg-white transition-all shadow-sm border border-white/50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="absolute bottom-6 left-6 px-4 py-1.5 bg-slate-900/90 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/10 shadow-sm">
                  {puzzle.difficulty}
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-3 group-hover:text-amber-600 transition-colors leading-tight line-clamp-2">{puzzle.title}</h3>
                  <div className="flex items-center justify-between text-xs font-black text-slate-400 mb-8 uppercase tracking-widest">
                    <span className="flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4 text-slate-300" /> {getCellCount(puzzle.grid)} {t('otherCrosswords.cells')}
                    </span>
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-300" /> {getWordCount(puzzle.clues)} {t('createCrossword.words')}
                    </span>
                    <span className="flex items-center gap-2 text-amber-500">
                      <Star className="w-4 h-4 fill-current" /> {puzzle.solvedCount} Plays
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => onSolve(puzzle)}
                  className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all group-hover:gap-4 shadow-xl shadow-slate-900/10"
                >
                  Play Puzzle <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
