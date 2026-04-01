/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlusCircle, LayoutGrid, Type, List, Save, Share2, Settings, Trash2, ArrowRight, X, Check, Undo, Redo, Edit2, Loader2 } from 'lucide-react';
import { cn, splitMarathiText } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';
import { db, auth, collection, doc, setDoc, getDocs, deleteDoc, query, where, Timestamp, handleFirestoreError, OperationType } from '../firebase';

interface WordEntry {
  word: string;
  clue: string;
  row: number;
  col: number;
  direction: 'across' | 'down';
  number?: number;
}

interface CreateCrosswordProps {
  initialData?: any;
  onCancel?: () => void;
}

export default function CreateCrossword({ initialData, onCancel }: CreateCrosswordProps) {
  const { t } = useLanguage();
  const [gridSize, setGridSize] = React.useState({ rows: 15, cols: 15 });
  const [tempGridSize, setTempGridSize] = React.useState({ rows: 15, cols: 15 });
  const [activeTool, setActiveTool] = React.useState('draw');
  const [isInitialized, setIsInitialized] = React.useState(false);
  const [grid, setGrid] = React.useState<boolean[][]>([]);
  const [gridLetters, setGridLetters] = React.useState<string[][]>([]);
  const [words, setWords] = React.useState<WordEntry[]>([]);
  const [highlightedWord, setHighlightedWord] = React.useState<number | null>(null);
  const [symmetry, setSymmetry] = React.useState(true);
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [difficulty, setDifficulty] = React.useState('Medium');
  const [isPublishing, setIsPublishing] = React.useState(false);
  const [isMouseDown, setIsMouseDown] = React.useState(false);
  const [lastToggledCell, setLastToggledCell] = React.useState<{r: number, c: number} | null>(null);
  const [message, setMessage] = React.useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [currentDraftId, setCurrentDraftId] = React.useState<string | null>(null);
  const [drafts, setDrafts] = React.useState<any[]>([]);
  const [publishedPuzzles, setPublishedPuzzles] = React.useState<any[]>([]);
  const [isLoadingDrafts, setIsLoadingDrafts] = React.useState(false);
  const [history, setHistory] = React.useState<{
    past: { grid: boolean[][], gridLetters: string[][], words: WordEntry[] }[],
    future: { grid: boolean[][], gridLetters: string[][], words: WordEntry[] }[]
  }>({ past: [], future: [] });

  // Initialize from initialData
  React.useEffect(() => {
    if (initialData && !isInitialized) {
      const parsedGrid = typeof initialData.grid === 'string' ? JSON.parse(initialData.grid) : (initialData.grid || []);
      const parsedGridLetters = typeof initialData.gridLetters === 'string' ? JSON.parse(initialData.gridLetters) : (initialData.gridLetters || []);
      const parsedWords = typeof (initialData.words || initialData.clues) === 'string' 
        ? JSON.parse(initialData.words || initialData.clues) 
        : (initialData.words || initialData.clues || []);

      const rows = initialData.rows || parsedGrid.length || 15;
      const cols = initialData.cols || (parsedGrid[0]?.length) || 15;

      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setDifficulty(initialData.difficulty || 'Medium');
      setGridSize({ rows, cols });
      setTempGridSize({ rows, cols });
      
      // Reconstruct grid and gridLetters
      const newGrid = Array(rows).fill(null).map(() => Array(cols).fill(true));
      const newGridLetters = Array(rows).fill(null).map(() => Array(cols).fill(''));
      
      parsedGrid.forEach((row: boolean[], r: number) => {
        if (Array.isArray(row)) {
          row.forEach((isBlack, c) => {
            if (r < rows && c < cols) {
              newGrid[r][c] = isBlack;
            }
          });
        }
      });

      // Use saved gridLetters if available, otherwise reconstruct from words
      if (parsedGridLetters.length > 0) {
        parsedGridLetters.forEach((row: string[], r: number) => {
          if (Array.isArray(row)) {
            row.forEach((letter, c) => {
              if (r < rows && c < cols) {
                newGridLetters[r][c] = letter;
              }
            });
          }
        });
      } else {
        parsedWords.forEach((w: WordEntry) => {
          const wordChars = splitMarathiText(w.word);
          for (let i = 0; i < wordChars.length; i++) {
            const r = w.direction === 'across' ? w.row : w.row + i;
            const c = w.direction === 'across' ? w.col + i : w.col;
            if (r < rows && c < cols) {
              newGridLetters[r][c] = wordChars[i].toUpperCase();
            }
          }
        });
      }

      setGrid(newGrid);
      setGridLetters(newGridLetters);
      setWords(parsedWords);
      setIsInitialized(true);
    } else if (!isInitialized) {
      const newGrid = Array(gridSize.rows).fill(null).map(() => Array(gridSize.cols).fill(true));
      const newGridLetters = Array(gridSize.rows).fill(null).map(() => Array(gridSize.cols).fill(''));
      setGrid(newGrid);
      setGridLetters(newGridLetters);
      setIsInitialized(true);
    }
  }, [initialData, isInitialized, gridSize.rows, gridSize.cols]);

  // Sync grid with words
  React.useEffect(() => {
    if (!isInitialized || words.length === 0 || grid.length === 0) return;
    
    let changed = false;
    const newGrid = [...grid.map(row => [...row])];
    
    words.forEach(w => {
      if (!w.word) return;
      const wordChars = splitMarathiText(w.word);
      for (let i = 0; i < wordChars.length; i++) {
        const r = w.direction === 'across' ? w.row : w.row + i;
        const c = w.direction === 'across' ? w.col + i : w.col;
        if (newGrid[r] && newGrid[r][c] === false) {
          newGrid[r][c] = true;
          changed = true;
        }
      }
    });

    if (changed) {
      setGrid(newGrid);
    }
  }, [words, isInitialized]);

  const pushToHistory = (currentGrid: boolean[][], currentLetters: string[][], currentWords: WordEntry[]) => {
    setHistory(prev => ({
      past: [...prev.past, { 
        grid: JSON.parse(JSON.stringify(currentGrid)), 
        gridLetters: JSON.parse(JSON.stringify(currentLetters)), 
        words: JSON.parse(JSON.stringify(currentWords)) 
      }].slice(-50),
      future: []
    }));
  };

  const undo = () => {
    if (history.past.length === 0) return;
    
    const prevState = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);
    
    setHistory(prev => ({
      past: newPast,
      future: [{ 
        grid: JSON.parse(JSON.stringify(grid)), 
        gridLetters: JSON.parse(JSON.stringify(gridLetters)), 
        words: JSON.parse(JSON.stringify(words)) 
      }, ...prev.future].slice(0, 50)
    }));

    setGrid(prevState.grid);
    setGridLetters(prevState.gridLetters);
    setWords(prevState.words);
  };

  const redo = () => {
    if (history.future.length === 0) return;
    
    const nextState = history.future[0];
    const newFuture = history.future.slice(1);
    
    setHistory(prev => ({
      past: [...prev.past, { 
        grid: JSON.parse(JSON.stringify(grid)), 
        gridLetters: JSON.parse(JSON.stringify(gridLetters)), 
        words: JSON.parse(JSON.stringify(words)) 
      }].slice(-50),
      future: newFuture
    }));

    setGrid(nextState.grid);
    setGridLetters(nextState.gridLetters);
    setWords(nextState.words);
  };

  // Initialize grid when isInitialized becomes true
  React.useEffect(() => {
    if (isInitialized && grid.length === 0) {
      const newGrid = Array.from({ length: gridSize.rows }, () => 
        Array.from({ length: gridSize.cols }, () => true)
      );
      const newLetters = Array.from({ length: gridSize.rows }, () => 
        Array.from({ length: gridSize.cols }, () => '')
      );
      setGrid(newGrid);
      setGridLetters(newLetters);
    }
  }, [isInitialized]);

  const handleResize = () => {
    const isGridEmpty = grid.length === 0 || grid.every(row => row.every(cell => cell === true));
    if (!isGridEmpty && !window.confirm('Resizing the grid may crop existing content. Continue?')) return;
    
    pushToHistory(grid, gridLetters, words);
    
    const newGrid = Array.from({ length: tempGridSize.rows }, (_, r) => 
      Array.from({ length: tempGridSize.cols }, (_, c) => grid[r]?.[c] ?? true)
    );
    const newLetters = Array.from({ length: tempGridSize.rows }, (_, r) => 
      Array.from({ length: tempGridSize.cols }, (_, c) => gridLetters[r]?.[c] ?? '')
    );
    
    setGrid(newGrid);
    setGridLetters(newLetters);
    setGridSize(tempGridSize);
    setIsInitialized(true);
    setMessage({ type: 'success', text: `Grid resized to ${tempGridSize.rows}x${tempGridSize.cols}!` });
  };

  const toggleCell = (r: number, c: number) => {
    if (activeTool !== 'draw') return;
    if (lastToggledCell?.r === r && lastToggledCell?.c === c) return;
    
    pushToHistory(grid, gridLetters, words);
    const newGrid = [...grid];
    newGrid[r] = [...newGrid[r]];
    newGrid[r][c] = !newGrid[r][c];
    
    const newLetters = [...gridLetters];
    newLetters[r] = [...newLetters[r]];

    if (symmetry) {
      const symR = gridSize.rows - 1 - r;
      const symC = gridSize.cols - 1 - c;
      newGrid[symR] = [...newGrid[symR]];
      newGrid[symR][symC] = newGrid[r][c];
      
      if (!newGrid[symR][symC]) {
        newLetters[symR] = [...newLetters[symR]];
        newLetters[symR][symC] = '';
      }
    }

    if (!newGrid[r][c]) {
      newLetters[r][c] = '';
    }

    setGrid(newGrid);
    setGridLetters(newLetters);
    setLastToggledCell({ r, c });
  };

  const addWord = () => {
    pushToHistory(grid, gridLetters, words);
    const newWord: WordEntry = {
      word: '',
      clue: '',
      row: 0,
      col: 0,
      direction: 'across'
    };
    setWords([...words, newWord]);
  };

  const updateWord = (index: number, field: keyof WordEntry, value: any) => {
    if (['row', 'col', 'direction', 'word'].includes(field)) {
      // For 'word', we might want to debounce, but for now let's just push
      // Actually, let's only push if it's a placement change or word change
      pushToHistory(grid, gridLetters, words);
    }
    const newWords = [...words];
    newWords[index] = { ...newWords[index], [field]: value };
    setWords(newWords);
  };

  const removeWord = (index: number) => {
    pushToHistory(grid, gridLetters, words);
    setWords(words.filter((_, i) => i !== index));
  };

  const insertFormatting = (index: number, format: 'bold' | 'italic') => {
    const textarea = document.getElementById(`clue-${index}`) as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = words[index].clue;
    const selectedText = text.substring(start, end);
    
    let formattedText = '';
    if (format === 'bold') {
      formattedText = `**${selectedText}**`;
    } else {
      formattedText = `*${selectedText}*`;
    }

    const newClue = text.substring(0, start) + formattedText + text.substring(end);
    updateWord(index, 'clue', newClue);
    
    // Restore focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + (format === 'bold' ? 2 : 1), end + (format === 'bold' ? 2 : 1));
    }, 0);
  };

  const handleAutoGenerate = () => {
    if (words.length === 0) {
      setMessage({ type: 'error', text: 'Please add some words first!' });
      return;
    }

    setIsPublishing(true); // Reuse publishing state for loading feedback
    
    setTimeout(() => {
      pushToHistory(grid, gridLetters, words);

      const rows = gridSize.rows;
      const cols = gridSize.cols;
      const newGrid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => false));
      const newLetters = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));
      const placedWords: WordEntry[] = [];

      // Sort words by length descending
      const sortedWords = [...words].sort((a, b) => b.word.length - a.word.length);

      const canPlace = (word: string, r: number, c: number, dir: 'across' | 'down') => {
        const wordChars = splitMarathiText(word.toUpperCase());
        if (dir === 'across') {
          if (c + wordChars.length > cols) return false;
          // Check if ends are clear
          if (c > 0 && newGrid[r][c - 1]) return false;
          if (c + wordChars.length < cols && newGrid[r][c + wordChars.length]) return false;

          for (let i = 0; i < wordChars.length; i++) {
            const existingLetter = newLetters[r][c + i];
            if (existingLetter && existingLetter !== wordChars[i]) return false;
            
            // If not an intersection, check neighbors
            if (!existingLetter) {
              if (r > 0 && newGrid[r - 1][c + i]) return false;
              if (r < rows - 1 && newGrid[r + 1][c + i]) return false;
            }
          }
        } else {
          if (r + wordChars.length > rows) return false;
          // Check ends
          if (r > 0 && newGrid[r - 1][c]) return false;
          if (r + wordChars.length < rows && newGrid[r + wordChars.length][c]) return false;

          for (let i = 0; i < wordChars.length; i++) {
            const existingLetter = newLetters[r + i][c];
            if (existingLetter && existingLetter !== wordChars[i]) return false;

            if (!existingLetter) {
              if (c > 0 && newGrid[r + i][c - 1]) return false;
              if (c < cols - 1 && newGrid[r + i][c + 1]) return false;
            }
          }
        }
        return true;
      };

      const place = (wordEntry: WordEntry, r: number, c: number, dir: 'across' | 'down') => {
        const wordChars = splitMarathiText(wordEntry.word.toUpperCase());
        if (dir === 'across') {
          for (let i = 0; i < wordChars.length; i++) {
            newGrid[r][c + i] = true;
            newLetters[r][c + i] = wordChars[i];
          }
        } else {
          for (let i = 0; i < wordChars.length; i++) {
            newGrid[r + i][c] = true;
            newLetters[r + i][c] = wordChars[i];
          }
        }
        placedWords.push({ ...wordEntry, row: r, col: c, direction: dir });
      };

      // Place first word in middle
      const firstWord = sortedWords[0];
      const firstWordChars = splitMarathiText(firstWord.word);
      const startR = Math.floor(rows / 2);
      const startC = Math.floor((cols - firstWordChars.length) / 2);
      place(firstWord, startR, Math.max(0, startC), 'across');

      // Try to place others
      for (let i = 1; i < sortedWords.length; i++) {
        const wordEntry = sortedWords[i];
        const wordChars = splitMarathiText(wordEntry.word.toUpperCase());
        let placed = false;

        // Try to intersect with already placed words
        for (const placedWord of placedWords) {
          if (placed) break;
          const placedWordChars = splitMarathiText(placedWord.word);
          for (let j = 0; j < placedWordChars.length; j++) {
            if (placed) break;
            for (let k = 0; k < wordChars.length; k++) {
              if (placedWordChars[j].toUpperCase() === wordChars[k]) {
                // Potential intersection
                const r = placedWord.direction === 'across' ? placedWord.row - k : placedWord.row + j - k;
                const c = placedWord.direction === 'across' ? placedWord.col + j : placedWord.col;
                const dir = placedWord.direction === 'across' ? 'down' : 'across';

                if (r >= 0 && r < rows && c >= 0 && c < cols && canPlace(wordEntry.word, r, c, dir)) {
                  place(wordEntry, r, c, dir);
                  placed = true;
                  break;
                }
              }
            }
          }
        }

        // If couldn't intersect, try random spot
        if (!placed) {
          for (let r = 0; r < rows && !placed; r++) {
            for (let c = 0; c < cols && !placed; c++) {
              if (canPlace(wordEntry.word, r, c, 'across')) {
                place(wordEntry, r, c, 'across');
                placed = true;
                break;
              }
            }
          }
        }
      }

      setGrid(newGrid);
      setGridLetters(newLetters);
      setWords(placedWords);
      setIsPublishing(false);
      setMessage({ type: 'success', text: `Layout generated! Placed ${placedWords.length} of ${words.length} words.` });
    }, 500);
  };

  const fetchDrafts = async () => {
    if (!auth.currentUser) return;
    setIsLoadingDrafts(true);
    try {
      // Fetch Drafts
      const q = query(collection(db, 'drafts'), where('creatorId', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      const fetchedDrafts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDrafts(fetchedDrafts);

      // Fetch Published Puzzles
      const qPub = query(collection(db, 'crosswords'), where('creatorId', '==', auth.currentUser.uid));
      const querySnapshotPub = await getDocs(qPub);
      const fetchedPub = querySnapshotPub.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPublishedPuzzles(fetchedPub);
    } catch (error) {
      console.error("Error fetching drafts/puzzles:", error);
    } finally {
      setIsLoadingDrafts(false);
    }
  };

  React.useEffect(() => {
    if (activeTool === 'manage') {
      fetchDrafts();
    }
  }, [activeTool]);

  const loadDraft = (draft: any) => {
    setTitle(draft.title || '');
    setDescription(draft.description || '');
    setDifficulty(draft.difficulty || 'Medium');
    setHistory({ past: [], future: [] });
    try {
      const loadedGrid = JSON.parse(draft.grid);
      setGrid(loadedGrid);
      setGridSize({ rows: loadedGrid.length, cols: loadedGrid[0].length });
      setGridLetters(draft.gridLetters ? JSON.parse(draft.gridLetters) : Array.from({ length: loadedGrid.length }, () => Array.from({ length: loadedGrid[0].length }, () => '')));
      setWords(JSON.parse(draft.clues));
      setCurrentDraftId(draft.id);
      setIsInitialized(true);
      setActiveTool('draw');
      setMessage({ type: 'success', text: 'Draft loaded!' });
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to parse draft data.' });
    }
  };

  const deleteDraft = async (e: React.MouseEvent, draftId: string) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this draft?')) return;
    try {
      await deleteDoc(doc(db, 'drafts', draftId));
      if (currentDraftId === draftId) {
        setCurrentDraftId(null);
      }
      fetchDrafts();
      setMessage({ type: 'success', text: 'Draft deleted.' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete draft.' });
    }
  };

  const handleReset = () => {
    if (!window.confirm('Are you sure you want to reset everything? This will clear the grid, words, and metadata.')) return;
    setHistory({ past: [], future: [] });
    setIsInitialized(false);
    setTitle('');
    setDescription('');
    setWords([]);
    setGrid([]);
    setGridLetters([]);
    setCurrentDraftId(null);
    setMessage({ type: 'success', text: 'Reset complete.' });
  };

  const handleSaveDraft = async () => {
    if (!auth.currentUser) {
      setMessage({ type: 'error', text: 'Please sign in to save drafts.' });
      return;
    }
    setIsPublishing(true);
    try {
      const draftId = currentDraftId || `draft_${Date.now()}`;
      await setDoc(doc(db, 'drafts', draftId), {
        title,
        description,
        difficulty,
        grid: JSON.stringify(grid),
        gridLetters: JSON.stringify(gridLetters),
        clues: JSON.stringify(words),
        creatorId: auth.currentUser.uid,
        updatedAt: new Date().toISOString()
      });
      setCurrentDraftId(draftId);
      setMessage({ type: 'success', text: 'Draft saved successfully!' });
      fetchDrafts();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save draft.' });
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePublish = async () => {
    if (!auth.currentUser) {
      setMessage({ type: 'error', text: 'Please sign in to publish.' });
      return;
    }

    if (!title || words.length === 0) {
      setMessage({ type: 'error', text: 'Please provide a title and at least one word.' });
      return;
    }

    setIsPublishing(true);
    setMessage(null);

    try {
      const crosswordId = initialData?.id || `cw_${Date.now()}`;
      const crosswordData = {
        id: crosswordId,
        title,
        description,
        difficulty,
        rows: gridSize.rows,
        cols: gridSize.cols,
        creatorId: auth.currentUser.uid,
        creatorName: auth.currentUser.displayName || 'Anonymous',
        grid: JSON.stringify(grid),
        gridLetters: JSON.stringify(gridLetters),
        clues: JSON.stringify(words),
        solvedCount: initialData?.solvedCount || 0,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'crosswords', crosswordId), crosswordData);
      
      // Delete draft if it exists
      if (currentDraftId) {
        await deleteDoc(doc(db, 'drafts', currentDraftId));
      }

      setMessage({ type: 'success', text: initialData ? 'Crossword updated successfully!' : t('createCrossword.publishSuccess') });
      // Reset after success
      setTimeout(() => {
        if (onCancel) {
          onCancel();
        } else {
          setIsInitialized(false);
          setTitle('');
          setDescription('');
          setWords([]);
          setCurrentDraftId(null);
          setMessage(null);
        }
      }, 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'crosswords');
      setMessage({ type: 'error', text: t('createCrossword.publishError') });
    } finally {
      setIsPublishing(false);
    }
  };

  const tools = [
    { id: 'draw', label: t('createCrossword.gridSize'), icon: LayoutGrid, desc: t('createCrossword.description') },
    { id: 'text', label: t('createCrossword.addWord'), icon: Type, desc: t('createCrossword.cluePlaceholder') },
    { id: 'manage', label: t('common.saveDraft'), icon: Save, desc: 'Manage your saved drafts' },
    { id: 'settings', label: t('profile.settings'), icon: Settings, desc: t('rules.description') },
  ];

  const isCellInHighlightedWord = (r: number, c: number) => {
    if (highlightedWord === null) return false;
    const word = words[highlightedWord];
    if (!word || !word.word) return false;
    const wordChars = splitMarathiText(word.word);
    
    if (word.direction === 'across') {
      return r === word.row && c >= word.col && c < word.col + wordChars.length;
    } else {
      return c === word.col && r >= word.row && r < word.row + wordChars.length;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-12">
      {message && (
        <div className={cn(
          "fixed top-8 right-8 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right duration-300",
          message.type === 'success' ? "bg-green-500 text-white" : "bg-red-500 text-white"
        )}>
          {message.type === 'success' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
          <p className="font-bold">{message.text}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            {initialData ? 'Edit' : t('createCrossword.title')} {t('common.crossword')}
          </h1>
          <p className="text-slate-500 mt-2 font-medium">{t('createCrossword.description')}</p>
        </div>
        <div className="flex gap-4">
          {onCancel && (
            <button 
              onClick={onCancel}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-bold transition-all"
            >
              {t('common.cancel')}
            </button>
          )}
          <button 
            onClick={handleSaveDraft}
            disabled={isPublishing}
            className="px-6 py-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-600 rounded-2xl font-bold flex items-center gap-2 transition-all"
          >
            <Save className="w-5 h-5" />
            {t('common.saveDraft')}
          </button>
          <button 
            onClick={handlePublish}
            disabled={isPublishing}
            className="px-6 py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-2xl font-bold flex items-center gap-2 transition-all shadow-xl shadow-amber-600/20"
          >
            <Share2 className="w-5 h-5" />
            {isPublishing ? t('common.loading') : (initialData ? t('common.save') : t('createCrossword.publish'))}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Sidebar Tools */}
        <div className="order-2 lg:order-1 lg:col-span-4 space-y-6 md:space-y-8">
          <div className="bg-white rounded-[32px] md:rounded-[40px] border border-slate-100 shadow-sm p-6 md:p-8 space-y-6 md:space-y-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('common.toolsResources')}</h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id)}
                  className={cn(
                    "w-full p-3 md:p-4 rounded-2xl text-left transition-all group relative overflow-hidden",
                    activeTool === tool.id
                      ? "bg-amber-50 text-amber-700 border-2 border-amber-100"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-2 border-transparent"
                  )}
                >
                  <div className="flex items-center gap-3 md:gap-4 relative z-10">
                    <div className={cn(
                      "w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-colors shrink-0",
                      activeTool === tool.id ? "bg-amber-200 text-amber-700" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                    )}>
                      <tool.icon className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div className="hidden sm:block">
                      <p className="font-black text-xs md:text-sm">{tool.label}</p>
                      <p className="text-[9px] md:text-[10px] font-medium opacity-60 leading-tight mt-0.5 line-clamp-1">{tool.desc}</p>
                    </div>
                    <div className="sm:hidden">
                      <p className="font-black text-[10px]">{tool.label}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {activeTool === 'draw' && (
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8 space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('createCrossword.gridSize')}</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('createCrossword.rows')}</label>
                  <input
                    type="number"
                    value={tempGridSize.rows}
                    onChange={(e) => setTempGridSize({ ...tempGridSize, rows: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-amber-500 outline-none transition-all font-bold text-slate-900"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('createCrossword.cols')}</label>
                  <input
                    type="number"
                    value={tempGridSize.cols}
                    onChange={(e) => setTempGridSize({ ...tempGridSize, cols: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-amber-500 outline-none transition-all font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                {[8, 10, 12, 15].map(size => (
                  <button
                    key={size}
                    onClick={() => setTempGridSize({ rows: size, cols: size })}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10px] font-black transition-all",
                      tempGridSize.rows === size && tempGridSize.cols === size
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    )}
                  >
                    {size}x{size}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={handleResize}
                className="w-full py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
              >
                Apply Resize
              </button>

              <div className="pt-4 space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Rotational Symmetry</span>
                    <span className="text-xs font-medium text-slate-500">Mirror black cells</span>
                  </div>
                  <button 
                    onClick={() => setSymmetry(!symmetry)}
                    className={cn(
                      "w-12 h-6 rounded-full transition-all relative",
                      symmetry ? "bg-amber-500" : "bg-slate-300"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      symmetry ? "left-7" : "left-1"
                    )} />
                  </button>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase">{t('common.totalCells')}</span>
                    <span className="text-sm font-black text-slate-900">{gridSize.rows * gridSize.cols}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, (gridSize.rows * gridSize.cols) / 1000 * 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'text' && (
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8 space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('createCrossword.addWord')}</h3>
                  <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                    {words.length}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleReset}
                    className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all"
                    title="Full Reset"
                  >
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </button>
                  <button 
                    onClick={() => setWords([])}
                    className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all"
                    title="Clear All Words"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={addWord}
                    className="p-2 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100 transition-all"
                  >
                    <PlusCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {words.map((word, idx) => (
                  <div 
                    key={idx} 
                    onMouseEnter={() => setHighlightedWord(idx)}
                    onMouseLeave={() => setHighlightedWord(null)}
                    className={cn(
                      "p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 relative group transition-all",
                      highlightedWord === idx && "border-amber-500 bg-amber-50/30 shadow-lg shadow-amber-500/5"
                    )}
                  >
                    <button 
                      onClick={() => removeWord(idx)}
                      className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="#"
                        value={word.number || ''}
                        onChange={(e) => updateWord(idx, 'number', parseInt(e.target.value) || undefined)}
                        className="w-12 bg-transparent font-black text-amber-600 outline-none border-b border-slate-200 focus:border-amber-500 text-center"
                        title="Clue Number"
                      />
                      <input
                        type="text"
                        placeholder={t('createCrossword.wordPlaceholder')}
                        value={word.word}
                        onChange={(e) => updateWord(idx, 'word', e.target.value)}
                        className="flex-1 bg-transparent font-black text-slate-900 outline-none border-b border-slate-200 focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 mb-1">
                        <button 
                          onClick={() => insertFormatting(idx, 'bold')}
                          className="p-1 px-2 text-[10px] font-black bg-slate-200 rounded hover:bg-slate-300 transition-colors"
                          title="Bold"
                        >
                          B
                        </button>
                        <button 
                          onClick={() => insertFormatting(idx, 'italic')}
                          className="p-1 px-2 text-[10px] font-serif italic bg-slate-200 rounded hover:bg-slate-300 transition-colors"
                          title="Italic"
                        >
                          I
                        </button>
                      </div>
                      <textarea
                        id={`clue-${idx}`}
                        placeholder={t('createCrossword.cluePlaceholder')}
                        value={word.clue}
                        onChange={(e) => updateWord(idx, 'clue', e.target.value)}
                        className="w-full bg-transparent text-xs text-slate-500 outline-none resize-none h-16 border border-slate-100 rounded-lg p-2 focus:border-amber-500 transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        placeholder="R"
                        value={word.row}
                        onChange={(e) => updateWord(idx, 'row', parseInt(e.target.value))}
                        className="px-2 py-1 bg-white rounded-lg text-[10px] font-bold outline-none"
                      />
                      <input
                        type="number"
                        placeholder="C"
                        value={word.col}
                        onChange={(e) => updateWord(idx, 'col', parseInt(e.target.value))}
                        className="px-2 py-1 bg-white rounded-lg text-[10px] font-bold outline-none"
                      />
                      <select
                        value={word.direction}
                        onChange={(e) => updateWord(idx, 'direction', e.target.value)}
                        className="px-2 py-1 bg-white rounded-lg text-[10px] font-bold outline-none"
                      >
                        <option value="across">A</option>
                        <option value="down">D</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'manage' && (
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8 space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
              <div className="space-y-8">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">My Drafts</h3>
                  {isLoadingDrafts ? (
                    <div className="flex justify-center py-4">
                      <div className="w-6 h-6 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : drafts.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 font-medium">No drafts found.</p>
                  ) : (
                    <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                      {drafts.map((draft) => (
                        <div 
                          key={draft.id} 
                          onClick={() => loadDraft(draft)}
                          className={cn(
                            "p-3 rounded-xl border-2 transition-all cursor-pointer group relative",
                            currentDraftId === draft.id ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-100 hover:border-slate-200"
                          )}
                        >
                          <button 
                            onClick={(e) => deleteDraft(e, draft.id)}
                            className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-black text-slate-900 truncate pr-6 text-xs">{draft.title || 'Untitled Draft'}</p>
                            <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-amber-500 transition-colors" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Published Puzzles</h3>
                  {isLoadingDrafts ? (
                    <div className="flex justify-center py-4">
                      <div className="w-6 h-6 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : publishedPuzzles.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 font-medium">No published puzzles found.</p>
                  ) : (
                    <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                      {publishedPuzzles.map((puzzle) => (
                        <div 
                          key={puzzle.id} 
                          onClick={() => {
                            setIsInitialized(false);
                            setTimeout(() => {
                              // We use a timeout to ensure state reset before loading new data
                              // In a real app, we'd use a better state management for this
                              const parsed = {
                                ...puzzle,
                                grid: typeof puzzle.grid === 'string' ? JSON.parse(puzzle.grid) : puzzle.grid,
                                gridLetters: typeof puzzle.gridLetters === 'string' ? JSON.parse(puzzle.gridLetters) : puzzle.gridLetters,
                                words: typeof (puzzle.words || puzzle.clues) === 'string' ? JSON.parse(puzzle.words || puzzle.clues) : (puzzle.words || puzzle.clues)
                              };
                              // We need to pass this to a handler that sets initialData
                              // But since we are inside CreateCrossword, we can just trigger a re-init
                              // Actually, it's better if we just use the existing initialData prop if possible
                              // For now, let's just manually set states
                              setTitle(puzzle.title || '');
                              setDescription(puzzle.description || '');
                              setDifficulty(puzzle.difficulty || 'Medium');
                              const rows = puzzle.rows || (typeof puzzle.grid === 'string' ? JSON.parse(puzzle.grid).length : puzzle.grid.length);
                              const cols = puzzle.cols || (typeof puzzle.grid === 'string' ? JSON.parse(puzzle.grid)[0].length : puzzle.grid[0].length);
                              setGridSize({ rows, cols });
                              setTempGridSize({ rows, cols });
                              setGrid(typeof puzzle.grid === 'string' ? JSON.parse(puzzle.grid) : puzzle.grid);
                              setGridLetters(typeof puzzle.gridLetters === 'string' ? JSON.parse(puzzle.gridLetters) : puzzle.gridLetters);
                              setWords(typeof (puzzle.words || puzzle.clues) === 'string' ? JSON.parse(puzzle.words || puzzle.clues) : (puzzle.words || puzzle.clues));
                              setIsInitialized(true);
                              setCurrentDraftId(null);
                              setMessage({ type: 'success', text: 'Loaded published crossword for editing!' });
                            }, 100);
                          }}
                          className="p-3 rounded-xl border-2 bg-slate-50 border-slate-100 hover:border-amber-200 hover:bg-amber-50 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-black text-slate-900 truncate pr-6 text-xs">{puzzle.title}</p>
                            <Edit2 className="w-3 h-3 text-slate-300 group-hover:text-amber-500 transition-colors" />
                          </div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                            {puzzle.difficulty} • {new Date(puzzle.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTool === 'settings' && (
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8 space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{t('profile.settings')}</h3>
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-amber-500 outline-none transition-all font-bold text-slate-900"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-amber-500 outline-none transition-all font-bold text-slate-900 h-24 resize-none"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-amber-500 outline-none transition-all font-bold text-slate-900"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                    <option value="Mega">Mega</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Editor / Canvas Area */}
        <div className="order-1 lg:order-2 lg:col-span-8 bg-white rounded-[32px] md:rounded-[56px] border-4 border-slate-50 shadow-2xl shadow-slate-200/50 p-6 md:p-12 flex flex-col items-center justify-center min-h-[500px] md:min-h-[700px] relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),_linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:32px_32px]" />
          
          {!isInitialized ? (
            <div className="relative z-10 text-center max-w-md p-4">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-amber-50 rounded-[32px] md:rounded-[48px] flex items-center justify-center mx-auto mb-6 md:mb-10 shadow-inner relative">
                <PlusCircle className="w-12 h-12 md:w-16 md:h-16 text-amber-600" />
                <div className="absolute -top-1 -right-1 md:-top-2 md:-right-2 w-8 h-8 md:w-10 md:h-10 bg-white rounded-xl md:rounded-2xl shadow-lg flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4 md:w-5 md:h-5 text-amber-600" />
                </div>
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-3 md:mb-4 tracking-tight">{t('createCrossword.preview')}</h3>
              <p className="text-slate-500 mb-8 md:mb-10 font-medium leading-relaxed text-sm md:text-base">
                {t('createCrossword.description')}
              </p>
              <button 
                onClick={() => setIsInitialized(true)}
                className="w-full sm:w-auto px-8 md:px-10 py-4 md:py-5 bg-slate-900 text-white rounded-2xl md:rounded-[24px] font-black hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/30 flex items-center justify-center gap-3 mx-auto group"
              >
                {t('common.create')} {gridSize.rows}x{gridSize.cols} {t('crossword.grid')} 
                <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center gap-6 md:gap-8 relative z-10">
              <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-6 mb-2 md:mb-4 w-full justify-center">
                <div className="flex gap-2">
                  <button
                    onClick={undo}
                    disabled={history.past.length === 0}
                    className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
                    title="Undo"
                  >
                    <Undo className="w-4 h-4" />
                  </button>
                  <button
                    onClick={redo}
                    disabled={history.future.length === 0}
                    className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
                    title="Redo"
                  >
                    <Redo className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 px-3 md:px-4 py-2 bg-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  {t('common.admin')}: {activeTool}
                </div>
                <button 
                  onClick={() => setIsInitialized(false)}
                  className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline"
                >
                  {t('createCrossword.resetGrid')}
                </button>
              </div>
              
              {/* Interactive Grid Editor */}
              <div 
                className="bg-slate-800 p-0.5 rounded-sm shadow-2xl overflow-auto max-w-full max-h-[50vh] md:max-h-[600px] custom-scrollbar border-4 border-slate-900"
                onMouseLeave={() => {
                  setIsMouseDown(false);
                  setLastToggledCell(null);
                }}
                onMouseUp={() => {
                  setIsMouseDown(false);
                  setLastToggledCell(null);
                }}
              >
                <div 
                  className="grid bg-slate-900"
                  style={{ 
                    gridTemplateColumns: `repeat(${gridSize.cols}, 32px)`,
                    width: 'fit-content',
                    gap: '1px'
                  }}
                >
                  {grid.map((row, r) => 
                    row.map((isWhite, c) => (
                      <div 
                        key={`${r}-${c}`} 
                        onMouseDown={() => {
                          if (activeTool === 'text' && words.length > 0) {
                            const targetIdx = highlightedWord !== null ? highlightedWord : words.length - 1;
                            updateWord(targetIdx, 'row', r);
                            updateWord(targetIdx, 'col', c);
                          } else {
                            setIsMouseDown(true);
                            toggleCell(r, c);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isMouseDown) {
                            toggleCell(r, c);
                          }
                        }}
                        className={cn(
                          "w-8 h-8 transition-colors cursor-pointer flex items-center justify-center relative",
                          (isWhite || words.some(w => {
                            if (!w.word) return false;
                            const wordChars = splitMarathiText(w.word);
                            if (w.direction === 'across') {
                              return r === w.row && c >= w.col && c < w.col + wordChars.length;
                            } else {
                              return c === w.col && r >= w.row && r < w.row + wordChars.length;
                            }
                          })) ? "bg-white" : "bg-slate-900",
                          isCellInHighlightedWord(r, c) && "bg-amber-100 ring-2 ring-amber-500 ring-inset z-10"
                        )}
                      >
                        {/* Cell Borders for extra clarity - Vertical and Horizontal lines */}
                        <div className="absolute inset-0 border-[0.5px] border-slate-200/30 pointer-events-none" />
                        
                        {/* Word Start Indicators */}
                        {words.some(w => w.row === r && w.col === c) && (
                          <span className="absolute top-0.5 left-0.5 text-[8px] font-bold text-slate-400">
                            {words.find(w => w.row === r && w.col === c)?.number || words.findIndex(w => w.row === r && w.col === c) + 1}
                          </span>
                        )}

                        {/* Display Letter */}
                        <span className="text-sm font-black text-slate-900 uppercase select-none">
                          {(() => {
                            const wordWithLetter = words.find(w => {
                              if (!w.word) return false;
                              const wordChars = splitMarathiText(w.word);
                              if (w.direction === 'across') {
                                return r === w.row && c >= w.col && c < w.col + wordChars.length;
                              } else {
                                return c === w.col && r >= w.row && r < w.row + wordChars.length;
                              }
                            });
                            if (wordWithLetter) {
                              const wordChars = splitMarathiText(wordWithLetter.word);
                              const charIdx = wordWithLetter.direction === 'across' ? c - wordWithLetter.col : r - wordWithLetter.row;
                              return wordChars[charIdx];
                            }
                            return gridLetters[r]?.[c] || '';
                          })()}
                        </span>

                        {isWhite && activeTool === 'draw' && (
                          <div className="w-full h-full opacity-0 hover:opacity-100 flex items-center justify-center bg-amber-50/50">
                            <X className="w-3 h-3 text-slate-300" />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-4 md:mt-8 w-full sm:w-auto">
                <button 
                  onClick={() => {
                    setGrid(grid.map(row => row.map(() => true)));
                    setGridLetters(gridLetters.map(row => row.map(() => '')));
                  }}
                  className="p-4 bg-slate-100 rounded-2xl text-slate-600 hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                  title="Clear Grid"
                >
                  <Trash2 className="w-6 h-6" />
                  <span className="sm:hidden font-bold">Clear Grid</span>
                </button>
                <div className="hidden sm:block h-14 w-px bg-slate-100 mx-2" />
                <button 
                  onClick={handleAutoGenerate}
                  disabled={isPublishing}
                  className="px-8 py-4 bg-amber-600 text-white rounded-2xl font-black shadow-xl shadow-amber-600/20 hover:bg-amber-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {isPublishing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    t('createCrossword.autoGenerate')
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

