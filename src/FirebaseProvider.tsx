/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, onAuthStateChanged, User, db, doc, getDoc, setDoc, updateDoc, Timestamp, signOut } from './firebase';

interface FirebaseContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  isAuthReady: boolean;
  updateProfile: (data: any) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const updateProfile = async (data: any) => {
    if (!user) return;
    try {
      const updatedProfile = { ...profile, ...data };
      await setDoc(doc(db, 'users', user.uid), updatedProfile, { merge: true });
      setProfile(updatedProfile);
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          let currentProfile: any = null;

          if (userDoc.exists()) {
            currentProfile = userDoc.data();
            
            // Check for inactive status
            if (currentProfile.status === 'inactive') {
              await signOut(auth);
              setUser(null);
              setProfile(null);
              setLoading(false);
              setIsAuthReady(true);
              alert("Your account has been deactivated. Please contact support.");
              return;
            }

            // Bootstrap Superadmin
            if (currentUser.email === 'admin@gmail.com' && !currentProfile.isAdmin) {
              const adminUpdate = { isAdmin: true, status: 'active' };
              await updateDoc(doc(db, 'users', currentUser.uid), adminUpdate);
              currentProfile = { ...currentProfile, ...adminUpdate };
            }
            
            setProfile(currentProfile);
          } else {
            // Create initial profile matching the new schema
            const isSuperAdmin = currentUser.email === 'admin@gmail.com';
            const newProfile = {
              uid: currentUser.uid,
              loginName: currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
              email: currentUser.email,
              mobile: '',
              totalPoints: 0,
              currentLevel: 1,
              solvedCells: 0,
              rank: 0,
              status: 'active',
              isAdmin: isSuperAdmin,
              activeSessions: {
                deviceId: navigator.userAgent,
                lastSeen: Timestamp.now(),
                location: 'Unknown'
              }
            };
            await setDoc(doc(db, 'users', currentUser.uid), newProfile);
            setProfile(newProfile);
          }
        } catch (error) {
          console.error("Error fetching/creating user profile:", error);
        }
      } else {
        setProfile(null);
      }
      
      setLoading(false);
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, profile, loading, isAuthReady, updateProfile }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
