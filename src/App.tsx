/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Navbar from './components/Navbar';
import Auth from './components/Auth';
import Home from './components/Home';
import CrosswordGrid from './components/CrosswordGrid';
import Leaderboard from './components/Leaderboard';
import AdminDashboard from './components/AdminDashboard';
import Rules from './components/Rules';
import Tutorial from './components/Tutorial';
import Dictionary from './components/Dictionary';
import FAQs from './components/FAQs';
import Subscription from './components/Subscription';
import PointsSystem from './components/PointsSystem';
import OtherCrosswords from './components/OtherCrosswords';
import CreateCrossword from './components/CreateCrossword';
import Profile from './components/Profile';
import MyCrosswords from './components/MyCrosswords';
import AdBanner from './components/AdBanner';
import SocialSharing from './components/SocialSharing';
import LevelProgression from './components/LevelProgression';
import MistakeAlert from './components/MistakeAlert';
import Footer from './components/Footer';
import { CROSSWORD_CONFIG } from './constants';
import { db, collection, onSnapshot, query, orderBy, doc, getDoc, updateDoc } from './firebase';

import { useFirebase } from './FirebaseProvider';

export default function App() {
  const { user, profile, loading } = useFirebase();
  const currentUser = React.useMemo(() => ({ ...user, ...profile }), [user, profile]);
  const [activeTab, _setActiveTab] = React.useState('home');
  
  const [users, setUsers] = React.useState<any[]>([]);
  const [crosswords, setCrosswords] = React.useState<any[]>([]);
  const [selectedCrossword, setSelectedCrossword] = React.useState<any | null>(null);

  // Fetch users for admin
  React.useEffect(() => {
    if (!user || !profile?.isAdmin) return;
    
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedUsers = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));
      setUsers(fetchedUsers);
    });

    return () => unsubscribe();
  }, [user, profile?.isAdmin]);

  // Fetch crosswords
  React.useEffect(() => {
    const q = query(collection(db, 'crosswords'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedCrosswords = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCrosswords(fetchedCrosswords);
    });

    return () => unsubscribe();
  }, []);

  const setActiveTab = React.useCallback((tab: string) => {
    const protectedTabs = ['create', 'profile', 'admin', 'my-crosswords'];
    if (protectedTabs.includes(tab) && !user) {
      _setActiveTab('auth');
    } else {
      _setActiveTab(tab);
    }
  }, [user]);

  const [selectedCell, setSelectedCell] = React.useState<{ row: number, col: number } | null>(null);
  const [selectedCrosswordId, setSelectedCrosswordId] = React.useState<string | null>(null);
  const [crosswordToEdit, setCrosswordToEdit] = React.useState<any | null>(null);
  const [showSharing, setShowSharing] = React.useState(false);
  const [showLevelUp, setShowLevelUp] = React.useState(false);
  const [mistakeInfo, setMistakeInfo] = React.useState<{ count: number } | null>(null);

  // Show mistake alert (simulated)
  const handleMistake = React.useCallback((count: number) => {
    setMistakeInfo({ count });
  }, []);

  const handleSolveCrossword = React.useCallback((cw: any) => {
    setSelectedCrossword(cw);
    setSelectedCrosswordId(cw.id);
    setActiveTab('solve');
  }, [setActiveTab]);

  const handleEditCrossword = React.useCallback((cw: any) => {
    setCrosswordToEdit(cw);
    setActiveTab('create');
  }, [setActiveTab]);

  // Show level up dialog every 23 cells solved (simulated)
  React.useEffect(() => {
    if (currentUser?.solvedCells > 0 && currentUser.solvedCells % 23 === 0) {
      setShowLevelUp(true);
    }
  }, [currentUser?.solvedCells]);

  // Show sharing dialog every 1000 cells solved (simulated)
  React.useEffect(() => {
    if (currentUser?.solvedCells > 0 && currentUser.solvedCells % 1000 === 0) {
      setShowSharing(true);
    }
  }, [currentUser?.solvedCells]);

  // Mock data for initial UI
  const mockLeaderboard = [
    { uid: '1', loginName: 'Milind Shintre', solvedCells: 12500, solvedWords: 4500, points: 38000, rank: 1 },
    { uid: '2', loginName: 'Rohan Kadam', solvedCells: 11200, solvedWords: 4100, points: 35000, rank: 2 },
    { uid: '3', loginName: 'Sneha Patil', solvedCells: 9800, solvedWords: 3600, points: 31000, rank: 3 },
    { uid: '4', loginName: 'Amit Deshmukh', solvedCells: 8500, solvedWords: 3100, points: 28000, rank: 4 },
  ];

  const mockUsers = [
    { uid: '1', loginName: 'Milind Shintre', email: 'milind@example.com', isAdmin: true },
    { uid: '2', loginName: 'Rohan Kadam', email: 'rohan@example.com', isAdmin: false },
  ];

  const content = React.useMemo(() => {
    switch (activeTab) {
      case 'home':
        return <Home onAction={setActiveTab} />;
      case 'solve':
        return (
          <CrosswordGrid 
            crosswordId={selectedCrosswordId}
            crossword={selectedCrossword}
            selectedCell={selectedCell}
            onCellClick={(row, col) => setSelectedCell(row === -1 ? null : { row, col })}
            userProgress={{}}
            onMistake={handleMistake}
            onComplete={() => {
              setSelectedCrossword(null);
              setSelectedCrosswordId(null);
              setActiveTab('home');
            }}
          />
        );
      case 'leaderboard':
        return <Leaderboard entries={mockLeaderboard} currentUser={currentUser} />;
      case 'admin':
        return (
          <AdminDashboard 
            users={users} 
            crosswords={crosswords} 
            onAction={(action, data) => {
              if (action === 'create') setActiveTab('create');
              if (action === 'solve') handleSolveCrossword(data);
              if (action === 'edit') handleEditCrossword(data);
            }} 
          />
        );
      case 'rules':
        return <Rules />;
      case 'tutorial':
        return <Tutorial />;
      case 'dictionary':
        return <Dictionary />;
      case 'faqs':
        return <FAQs />;
      case 'subscription':
        return <Subscription />;
      case 'points':
        return <PointsSystem />;
      case 'others':
        return <OtherCrosswords onSolve={handleSolveCrossword} />;
      case 'my-crosswords':
        return <MyCrosswords onSolve={handleSolveCrossword} onEdit={handleEditCrossword} onAction={setActiveTab} />;
      case 'create':
        return <CreateCrossword initialData={crosswordToEdit} onCancel={() => {
          setCrosswordToEdit(null);
          setActiveTab(profile?.isAdmin ? 'admin' : 'home');
        }} />;
      case 'profile':
        return <Profile user={currentUser} onAction={setActiveTab} />;
      case 'auth':
        return <Auth onAuthSuccess={() => setActiveTab('home')} />;
      default:
        return <Home onAction={setActiveTab} />;
    }
  }, [activeTab, selectedCell, currentUser, handleMistake, setActiveTab, selectedCrosswordId, handleSolveCrossword]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-white font-black uppercase tracking-widest text-sm animate-pulse">Loading Mega Experience...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
      <main className="flex-1 overflow-auto">
        {content}
      </main>
      {activeTab === 'solve' && <AdBanner />}
      {activeTab !== 'solve' && <Footer onAction={setActiveTab} />}
      {showSharing && (
        <SocialSharing 
          progress={currentUser?.solvedCells || 1000} 
          onClose={() => setShowSharing(false)} 
        />
      )}
      {showLevelUp && (
        <LevelProgression 
          currentLevel={currentUser?.level || 1} 
          solvedCells={currentUser?.solvedCells || 23} 
          onClose={() => setShowLevelUp(false)} 
        />
      )}
      {mistakeInfo && (
        <MistakeAlert 
          mistakes={mistakeInfo.count} 
          onClose={() => setMistakeInfo(null)} 
          onUnlock={() => setMistakeInfo(null)} 
        />
      )}
    </div>
  );
}
