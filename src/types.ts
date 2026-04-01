/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  loginName: string;
  email: string;
  mobileNumber: string;
  address: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  points: number;
  level: number;
  solvedCells: number;
  solvedWords: number;
  mistakesCount: number;
  isAdmin: boolean;
  lastLoginLocation?: string;
  createdAt: number;
}

export interface CrosswordCell {
  row: number;
  col: number;
  isBlack: boolean;
  correctChar?: string; // Devanagari character
  indexNumber?: number; // 1-23,000 for starting cells
  userChar?: string;
  isConfirmed: boolean;
  mistakes: number;
  isLocked: boolean;
}

export interface LeaderboardEntry {
  uid: string;
  loginName: string;
  solvedCells: number;
  solvedWords: number;
  points: number;
  rank: number;
}

export interface LevelConfig {
  levelNumber: number;
  requiredCells: number;
  isCompleted: boolean;
}

export interface AppSettings {
  totalCells: number;
  totalWords: number;
  maxPoints: number;
  errorLimitStart: number; // 7000 cells
  mistakesPerCellLimit: number; // 3 mistakes
}
