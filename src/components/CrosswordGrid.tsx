/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CROSSWORD_CONFIG, COLORS } from '../constants';
import { cn, splitMarathiText } from '../lib/utils';
import { Check, X, ZoomIn, ZoomOut, Maximize2, Loader2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { db, doc, getDoc } from '../firebase';
import ReactMarkdown from 'react-markdown';

interface CrosswordGridProps {
  crosswordId: string | null;
  crossword?: any;
  onCellClick: (row: number, col: number) => void;
  selectedCell: { row: number, col: number } | null;
  userProgress: any;
  onMistake?: (count: number) => void;
  onComplete?: () => void;
}

export default function CrosswordGrid({ crosswordId, crossword, onCellClick, selectedCell, userProgress, onMistake, onComplete }: CrosswordGridProps) {
  const { t } = useLanguage();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = React.useState(1);
  const [input, setInput] = React.useState('');
  const [mistakes, setMistakes] = React.useState<Record<number, Record<number, number>>>({});
  const [correctCells, setCorrectCells] = React.useState<Record<number, Record<number, string>>>({});
  const [direction, setDirection] = React.useState<'across' | 'down'>('across');
  const [puzzleData, setPuzzleData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(!!crosswordId || !!crossword);
  const [error, setError] = React.useState<string | null>(null);
  
  const cellSize = 40 * zoom;

  React.useEffect(() => {
    if (crossword) {
      setPuzzleData({
        ...crossword,
        grid: typeof crossword.grid === 'string' ? JSON.parse(crossword.grid) : crossword.grid,
        clues: typeof crossword.clues === 'string' ? JSON.parse(crossword.clues) : (crossword.clues || crossword.words || [])
      });
      setLoading(false);
      return;
    }
    if (!crosswordId) return;

    const fetchPuzzle = async () => {
      setLoading(true);
      setError(null);
      try {
        const docRef = doc(db, 'crosswords', crosswordId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setPuzzleData({
            ...data,
            grid: JSON.parse(data.grid),
            clues: JSON.parse(data.clues)
          });
        } else {
          setError("Puzzle not found");
        }
      } catch (err) {
        console.error("Error fetching puzzle:", err);
        setError("Failed to load puzzle");
      } finally {
        setLoading(false);
      }
    };

    fetchPuzzle();
  }, [crosswordId]);

  const findNextEmptyCell = React.useCallback((row: number, col: number, dir: 'across' | 'down') => {
    if (!puzzleData) return null;
    
    const word = puzzleData.clues.find((w: any) => {
      const wordChars = splitMarathiText(w.word);
      return w.direction === dir && 
        (dir === 'across' ? (w.row === row && col >= w.col && col < w.col + wordChars.length) 
                          : (w.col === col && row >= w.row && row < w.row + wordChars.length));
    });
    
    if (!word) return null;
    
    const wordChars = splitMarathiText(word.word);
    const startIdx = dir === 'across' ? col - word.col : row - word.row;
    
    // Check cells after current position
    for (let i = startIdx + 1; i < wordChars.length; i++) {
      const r = dir === 'across' ? word.row : word.row + i;
      const c = dir === 'across' ? word.col + i : word.col;
      if (!correctCells[r]?.[c]) return { row: r, col: c };
    }
    
    // Wrap around to start of word
    for (let i = 0; i <= startIdx; i++) {
      const r = dir === 'across' ? word.row : word.row + i;
      const c = dir === 'across' ? word.col + i : word.col;
      if (!correctCells[r]?.[c]) return { row: r, col: c };
    }
    
    return null;
  }, [puzzleData, correctCells]);

  const handleInputConfirm = () => {
    if (!selectedCell || !input || !puzzleData) return;

    // Find if there's a word at this position in current direction
    let word = puzzleData.clues.find((w: any) => {
      const wordChars = splitMarathiText(w.word);
      if (w.direction === direction) {
        if (direction === 'across') {
          return w.row === selectedCell.row && 
                 selectedCell.col >= w.col && 
                 selectedCell.col < w.col + wordChars.length;
        } else {
          return w.col === selectedCell.col && 
                 selectedCell.row >= w.row && 
                 selectedCell.row < w.row + wordChars.length;
        }
      }
      return false;
    });

    // Fallback to any word if not in current direction
    if (!word) {
      word = puzzleData.clues.find((w: any) => {
        const wordChars = splitMarathiText(w.word);
        if (w.direction === 'across') {
          return w.row === selectedCell.row && 
                 selectedCell.col >= w.col && 
                 selectedCell.col < w.col + wordChars.length;
        } else {
          return w.col === selectedCell.col && 
                 selectedCell.row >= w.row && 
                 selectedCell.row < w.row + wordChars.length;
        }
      });
    }

    if (!word) return;

    const wordChars = splitMarathiText(word.word);
    const charIdx = word.direction === 'across' ? selectedCell.col - word.col : selectedCell.row - word.row;
    const isCorrect = wordChars[charIdx].toUpperCase() === input.toUpperCase();

    if (!isCorrect) {
      const currentMistakes = (mistakes[selectedCell.row]?.[selectedCell.col] || 0) + 1;
      setMistakes(prev => ({
        ...prev,
        [selectedCell.row]: {
          ...(prev[selectedCell.row] || {}),
          [selectedCell.col]: currentMistakes
        }
      }));
      
      onMistake?.(currentMistakes);
      return;
    }

    // Success logic
    setCorrectCells(prev => ({
      ...prev,
      [selectedCell.row]: {
        ...(prev[selectedCell.row] || {}),
        [selectedCell.col]: input.toUpperCase()
      }
    }));
    setInput('');
    
    // Automatically select the next empty cell
    const next = findNextEmptyCell(selectedCell.row, selectedCell.col, direction);
    if (next) {
      onCellClick(next.row, next.col);
    } else {
      onCellClick(-1, -1);
    }
  };

  // Draw the grid on the canvas with virtualization
  const drawGrid = React.useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !puzzleData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rows = puzzleData.grid.length;
    const cols = puzzleData.grid[0].length;

    const width = cols * cellSize;
    const height = rows * cellSize;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.clearRect(0, 0, width, height);

    const scrollLeft = container.scrollLeft;
    const scrollTop = container.scrollTop;
    const viewportWidth = container.clientWidth;
    const viewportHeight = container.clientHeight;

    const startCol = Math.floor(scrollLeft / cellSize);
    const endCol = Math.ceil((scrollLeft + viewportWidth) / cellSize);
    const startRow = Math.floor(scrollTop / cellSize);
    const endRow = Math.ceil((scrollTop + viewportHeight) / cellSize);

    const currentWord = selectedCell && puzzleData ? puzzleData.clues.find((w: any) => {
      const wordChars = splitMarathiText(w.word);
      return w.direction === direction && 
        (direction === 'across' ? (w.row === selectedCell.row && selectedCell.col >= w.col && selectedCell.col < w.col + wordChars.length) 
                                : (w.col === selectedCell.col && selectedCell.row >= w.row && selectedCell.row < w.row + wordChars.length));
    }) : null;

    for (let r = Math.max(0, startRow); r < Math.min(rows, endRow); r++) {
      for (let c = Math.max(0, startCol); c < Math.min(cols, endCol); c++) {
        const x = c * cellSize;
        const y = r * cellSize;

        const isWhite = puzzleData.grid[r][c];

        ctx.fillStyle = !isWhite ? COLORS.blackCell : COLORS.whiteCell;
        ctx.fillRect(x, y, cellSize, cellSize);

        // Highlight current word
        if (currentWord) {
          const wordChars = splitMarathiText(currentWord.word);
          const inWord = direction === 'across' 
            ? (r === currentWord.row && c >= currentWord.col && c < currentWord.col + wordChars.length)
            : (c === currentWord.col && r >= currentWord.row && r < currentWord.row + wordChars.length);
          
          if (inWord && !(selectedCell?.row === r && selectedCell?.col === c)) {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
            ctx.fillRect(x, y, cellSize, cellSize);
          }
        }

        ctx.strokeStyle = COLORS.cellBorder;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);

        // Draw word numbers
        const wordStart = puzzleData.clues.find((w: any) => w.row === r && w.col === c);
        if (wordStart) {
          const idx = wordStart.number || (puzzleData.clues.indexOf(wordStart) + 1);
          ctx.fillStyle = COLORS.text;
          ctx.font = `bold ${10 * zoom}px Arial`;
          ctx.fillText(idx.toString(), x + 2, y + 10 * zoom);
        }

        if (selectedCell?.row === r && selectedCell?.col === c) {
          ctx.strokeStyle = COLORS.accent;
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1.5, y + 1.5, cellSize - 3, cellSize - 3);
        }

        // Draw correct letters
        const correctLetter = correctCells[r]?.[c];
        if (correctLetter) {
          ctx.fillStyle = COLORS.text;
          ctx.font = `bold ${24 * zoom}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(correctLetter, x + cellSize / 2, y + cellSize / 2 + 2 * zoom);
        }
      }
    }
  }, [cellSize, selectedCell, puzzleData, zoom, correctCells, direction]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || !puzzleData) return;

    let rafId: number;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        drawGrid();
      });
    };

    container.addEventListener('scroll', handleScroll);
    drawGrid(); // Initial draw

    return () => {
      container.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, [drawGrid, puzzleData]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !puzzleData) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor(x / cellSize);
    const row = Math.floor(y / cellSize);
    
    // Only select if it's a white cell
    if (puzzleData.grid[row]?.[col]) {
      if (selectedCell?.row === row && selectedCell?.col === col) {
        setDirection(prev => prev === 'across' ? 'down' : 'across');
      } else {
        let targetRow = row;
        let targetCol = col;
        
        // If the cell is already correct, find the next empty one in the word
        if (correctCells[row]?.[col]) {
          const next = findNextEmptyCell(row, col, direction);
          if (next) {
            targetRow = next.row;
            targetCol = next.col;
          }
        }
        onCellClick(targetRow, targetCol);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 gap-4 min-h-[400px]">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{t('common.loading')}</p>
      </div>
    );
  }

  if (error || !puzzleData) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 gap-6 p-8 text-center min-h-[400px]">
        <div className="w-20 h-20 bg-red-50 rounded-[32px] flex items-center justify-center">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-900 mb-2">{error || "No Puzzle Selected"}</h3>
          <p className="text-slate-500 font-medium max-w-md mx-auto">
            Please select a crossword from the community or create your own to start solving.
          </p>
        </div>
      </div>
    );
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const pastedText = e.clipboardData.getData('text');
    if (!pastedText || !selectedCell || !puzzleData) return;

    const aksharas = splitMarathiText(pastedText);
    if (aksharas.length === 0) return;

    // Find the current word
    let word = puzzleData.clues.find((w: any) => {
      const wordChars = splitMarathiText(w.word);
      if (w.direction === direction) {
        if (direction === 'across') {
          return w.row === selectedCell.row && 
                 selectedCell.col >= w.col && 
                 selectedCell.col < w.col + wordChars.length;
        } else {
          return w.col === selectedCell.col && 
                 selectedCell.row >= w.row && 
                 selectedCell.row < w.row + wordChars.length;
        }
      }
      return false;
    });

    if (!word) return;

    const wordChars = splitMarathiText(word.word);
    const startCharIdx = word.direction === 'across' ? selectedCell.col - word.col : selectedCell.row - word.row;
    
    const newCorrectCells = { ...correctCells };
    let lastR = selectedCell.row;
    let lastC = selectedCell.col;

    for (let i = 0; i < aksharas.length && (startCharIdx + i) < wordChars.length; i++) {
      const r = word.direction === 'across' ? word.row : word.row + startCharIdx + i;
      const c = word.direction === 'across' ? word.col + startCharIdx + i : word.col;
      
      if (wordChars[startCharIdx + i].toUpperCase() === aksharas[i].toUpperCase()) {
        if (!newCorrectCells[r]) newCorrectCells[r] = {};
        newCorrectCells[r][c] = aksharas[i].toUpperCase();
        lastR = r;
        lastC = c;
      }
    }

    setCorrectCells(newCorrectCells);
    
    // Move to next empty cell after the pasted sequence
    const next = findNextEmptyCell(lastR, lastC, direction);
    if (next) {
      onCellClick(next.row, next.col);
    } else {
      onCellClick(-1, -1);
    }
    
    e.preventDefault();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3 md:gap-6">
          <div className="flex bg-slate-100 rounded-xl p-1 shadow-inner">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
              className="p-2 hover:bg-white hover:shadow-md rounded-lg transition-all text-slate-600 active:scale-90"
              title={t('common.zoomOut')}
            >
              <ZoomOut className="w-4 h-4 md:w-5 md:h-5" />
            </button>
            <div className="px-3 md:px-4 flex items-center text-sm font-bold text-slate-700 min-w-[60px] md:min-w-[80px] justify-center">
              {Math.round(zoom * 100)}%
            </div>
            <button
              onClick={() => setZoom(Math.min(2, zoom + 0.2))}
              className="p-2 hover:bg-white hover:shadow-md rounded-lg transition-all text-slate-600 active:scale-90"
              title={t('common.zoomIn')}
            >
              <ZoomIn className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
          <div className="hidden sm:block h-8 w-px bg-slate-200" />
          <div className="hidden sm:flex flex-col">
            <span className="text-sm font-bold text-slate-900 truncate max-w-[200px]">{puzzleData.title}</span>
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
              {puzzleData.grid?.[0]?.length || 0} x {puzzleData.grid?.length || 0} • {puzzleData.difficulty || 'Normal'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 transition-all active:scale-95 border border-transparent hover:border-slate-200">
            <Maximize2 className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Grid Container */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent bg-slate-100/50 flex items-start justify-center"
        >
          <div className="inline-block bg-white shadow-2xl shadow-slate-300/50 rounded-xl overflow-hidden border-8 border-white">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="cursor-pointer touch-none"
            />
          </div>
        </div>

        {/* Clues Panel (Side on Desktop, Bottom on Mobile) */}
        <div className="w-full lg:w-[400px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col h-[300px] lg:h-full shadow-2xl lg:shadow-none z-10">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              {t('crossword.clues')}
            </h3>
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <div className="w-2 h-2 rounded-full bg-slate-200" />
              <div className="w-2 h-2 rounded-full bg-slate-200" />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar">
            <section>
              <div className="flex items-center gap-3 mb-4 sticky top-0 bg-white py-1 z-10">
                <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">A</span>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Across</h4>
              </div>
              <div className="space-y-4">
                {puzzleData.clues.filter((w: any) => w.direction === 'across').map((w: any, i: number) => (
                  <div 
                    key={i} 
                    className={cn(
                      "group p-3 rounded-xl transition-all cursor-pointer border border-transparent",
                      selectedCell && direction === 'across' && w.row === selectedCell.row && selectedCell.col >= w.col && selectedCell.col < w.col + w.word.length
                        ? "bg-amber-50 border-amber-100 shadow-sm"
                        : "hover:bg-slate-50"
                    )}
                    onClick={() => onCellClick(w.row, w.col)}
                  >
                    <div className="flex gap-3">
                      <span className={cn(
                        "font-black text-sm min-w-[24px] transition-colors",
                        selectedCell && direction === 'across' && w.row === selectedCell.row && selectedCell.col >= w.col && selectedCell.col < w.col + w.word.length
                          ? "text-amber-600"
                          : "text-slate-400 group-hover:text-slate-600"
                      )}>
                        {w.number || (puzzleData.clues.indexOf(w) + 1)}
                      </span>
                      <div className="prose prose-slate prose-sm max-w-none text-slate-700 font-medium leading-relaxed">
                        <ReactMarkdown>{w.clue}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4 sticky top-0 bg-white py-1 z-10">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">D</span>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Down</h4>
              </div>
              <div className="space-y-4">
                {puzzleData.clues.filter((w: any) => w.direction === 'down').map((w: any, i: number) => (
                  <div 
                    key={i} 
                    className={cn(
                      "group p-3 rounded-xl transition-all cursor-pointer border border-transparent",
                      selectedCell && direction === 'down' && w.col === selectedCell.col && selectedCell.row >= w.row && selectedCell.row < w.row + w.word.length
                        ? "bg-indigo-50 border-indigo-100 shadow-sm"
                        : "hover:bg-slate-50"
                    )}
                    onClick={() => onCellClick(w.row, w.col)}
                  >
                    <div className="flex gap-3">
                      <span className={cn(
                        "font-black text-sm min-w-[24px] transition-colors",
                        selectedCell && direction === 'down' && w.col === selectedCell.col && selectedCell.row >= w.row && selectedCell.row < w.row + w.word.length
                          ? "text-indigo-600"
                          : "text-slate-400 group-hover:text-slate-600"
                      )}>
                        {w.number || (puzzleData.clues.indexOf(w) + 1)}
                      </span>
                      <div className="prose prose-slate prose-sm max-w-none text-slate-700 font-medium leading-relaxed">
                        <ReactMarkdown>{w.clue}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Input Overlay (only shown when a cell is selected) */}
      {selectedCell && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-white rounded-[32px] shadow-2xl shadow-slate-900/30 p-6 md:p-8 border border-slate-100 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-8 duration-500 z-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 font-black text-lg">
                {puzzleData.clues.find((w: any) => 
                  w.direction === direction && 
                  (direction === 'across' ? (w.row === selectedCell.row && selectedCell.col >= w.col && selectedCell.col < w.col + w.word.length) 
                                          : (w.col === selectedCell.col && selectedCell.row >= w.row && selectedCell.row < w.row + w.word.length))
                )?.number || '?'}
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                  {direction} {t('crossword.cell')}
                </h3>
                <p className="text-xs text-slate-500 font-medium">{t('crossword.enterChar')}</p>
              </div>
            </div>
            <button 
              onClick={() => onCellClick(-1, -1)}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-all active:scale-90"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex gap-4">
            <input
              type="text"
              autoFocus
              value={input}
              onChange={(e) => {
                const val = e.target.value;
                const aksharas = splitMarathiText(val);
                // If they typed something, just take the last akshara
                if (aksharas.length > 0) {
                  setInput(aksharas[aksharas.length - 1]);
                } else {
                  setInput('');
                }
              }}
              onPaste={handlePaste}
              onKeyDown={(e) => e.key === 'Enter' && handleInputConfirm()}
              className="flex-1 h-20 text-4xl font-black text-center bg-slate-50 border-4 border-slate-100 rounded-2xl focus:border-amber-500 focus:bg-white outline-none transition-all shadow-inner text-slate-900 uppercase"
            />
            <button 
              onClick={handleInputConfirm}
              disabled={!input}
              className="w-20 h-20 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl flex items-center justify-center shadow-xl shadow-amber-600/30 transition-all active:scale-95 group"
            >
              <Check className="w-10 h-10 group-hover:scale-110 transition-transform" />
            </button>
          </div>
          
          <div className="flex items-center justify-center gap-2 py-2 px-4 bg-slate-50 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
              {t('crossword.confirmSave')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

