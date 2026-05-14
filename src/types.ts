/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export enum ExerciseType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  FILL_IN_BLANKS = 'FILL_IN_BLANKS',
  SENTENCE_CONSTRUCTION = 'SENTENCE_CONSTRUCTION',
  MATCHING = 'MATCHING',
  LISTENING = 'LISTENING',
}

export interface VocabularyWord {
  id: string;
  word: string;
  phonetic: string;
  definition: string;
  example: string;
  difficulty: Difficulty;
  category: string;
  level: number;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Exercise {
  id: string;
  type: ExerciseType;
  question: string;
  options?: string[];
  pairs?: MatchingPair[];
  correctAnswer: string;
  explanation: string;
  difficulty: Difficulty;
  level: number;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  requirement: number;
}

export interface UserStats {
  score: number;
  wordsMastered: number;
  exercisesCompleted: number;
  pronunciationsPerfected: number;
  badges: string[];
}
