/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Difficulty, ExerciseType, VocabularyWord, Exercise, Badge } from './types';

export const VOCABULARY_LIST: VocabularyWord[] = [
  // LEVEL 1: Basics (Animals, Colors, Simple Nouns)
  {
    id: 'v1',
    word: 'Apple',
    phonetic: '/ˈapəl/',
    definition: 'A round fruit that is usually red or green.',
    example: 'I like to eat a crunchy red apple for my snack.',
    difficulty: Difficulty.BEGINNER,
    category: 'Fruit',
    level: 1
  },
  {
    id: 'v2',
    word: 'Happy',
    phonetic: '/ˈhapē/',
    definition: 'Feeling or showing joy and pleasure.',
    example: 'I felt very happy when I saw my friends at school!',
    difficulty: Difficulty.BEGINNER,
    category: 'Feelings',
    level: 1
  },
  {
    id: 'v3',
    word: 'Elephant',
    phonetic: '/ˈeləfənt/',
    definition: 'A very large gray animal with big ears and a long trunk.',
    example: 'The elephant at the zoo used its trunk to pick up some hay.',
    difficulty: Difficulty.BEGINNER,
    category: 'Animals',
    level: 1
  },
  // LEVEL 2: Actions and Descriptions
  {
    id: 'v4',
    word: 'Courage',
    phonetic: '/ˈkərij/',
    definition: 'Being brave when you are scared.',
    example: 'It took a lot of courage to jump off the high diving board!',
    difficulty: Difficulty.BEGINNER,
    category: 'Feelings',
    level: 2
  },
  {
    id: 'v5',
    word: 'Curious',
    phonetic: '/ˈkyo͝orēəs/',
    definition: 'Wanting to know or learn about something.',
    example: 'The curious kitten explored every corner of the new house.',
    difficulty: Difficulty.BEGINNER,
    category: 'Personality',
    level: 2
  },
  {
    id: 'v6',
    word: 'Imagine',
    phonetic: '/iˈmajən/',
    definition: 'To form a picture in your mind of something new.',
    example: 'Close your eyes and imagine you are flying through the stars!',
    difficulty: Difficulty.BEGINNER,
    category: 'Action',
    level: 2
  },
  // LEVEL 3: Complex Concepts
  {
    id: 'v7',
    word: 'Adventure',
    phonetic: '/ədˈvenCHər/',
    definition: 'An exciting or unusual experience.',
    example: 'We went on a mountain adventure and found a hidden cave!',
    difficulty: Difficulty.BEGINNER,
    category: 'Action',
    level: 3
  },
  {
    id: 'v8',
    word: 'Grateful',
    phonetic: '/ˈɡrātfəl/',
    definition: 'Feeling or showing thanks.',
    example: 'I am grateful for the delicious lunch my mom made.',
    difficulty: Difficulty.BEGINNER,
    category: 'Feelings',
    level: 3
  },
];

export const EXERCISES: Exercise[] = [
  {
    id: 'e1',
    type: ExerciseType.MULTIPLE_CHOICE,
    question: 'Which fruit is usually red or green and crunchy?',
    options: ['Apple', 'Banana', 'Grape', 'Orange'],
    correctAnswer: 'Apple',
    explanation: 'Apples are delicious fruits that come in red, green, and yellow!',
    difficulty: Difficulty.BEGINNER,
    level: 1
  },
  {
    id: 'e2',
    type: ExerciseType.FILL_IN_BLANKS,
    question: 'An ____ is a very big animal with a long trunk.',
    correctAnswer: 'elephant',
    explanation: 'Elephants are the biggest land animals on Earth!',
    difficulty: Difficulty.BEGINNER,
    level: 1
  },
  {
    id: 'e3',
    type: ExerciseType.SENTENCE_CONSTRUCTION,
    question: 'Unscramble: [is] [blue] [sky] [The]',
    correctAnswer: 'The sky is blue',
    explanation: 'Great job! You made a perfect sentence about the sky.',
    difficulty: Difficulty.BEGINNER,
    level: 2
  },
  {
    id: 'e4',
    type: ExerciseType.FILL_IN_BLANKS,
    question: 'You show ____ when you do something even if it is a little scary.',
    correctAnswer: 'courage',
    explanation: 'Courage is another word for being brave!',
    difficulty: Difficulty.BEGINNER,
    level: 2
  },
  {
    id: 'e5',
    type: ExerciseType.MULTIPLE_CHOICE,
    question: 'When you want to learn more about something, you are:',
    options: ['Bored', 'Sleepy', 'Curious', 'Angry'],
    correctAnswer: 'Curious',
    explanation: 'Curiosity helps us learn new things every day!',
    difficulty: Difficulty.BEGINNER,
    level: 3
  },
  {
    id: 'e6',
    type: ExerciseType.MATCHING,
    question: 'Match the animal with its sound!',
    pairs: [
      { id: 'p1', left: 'Dog', right: 'Woof' },
      { id: 'p2', left: 'Cat', right: 'Meow' },
      { id: 'p3', left: 'Cow', right: 'Moo' },
    ],
    correctAnswer: 'p1:Woof,p2:Meow,p3:Moo',
    explanation: 'Animals make very distinct sounds! Woof, Meow, and Moo!',
    difficulty: Difficulty.BEGINNER,
    level: 1
  },
  {
    id: 'e7',
    type: ExerciseType.LISTENING,
    question: 'Listen and type the word you hear!',
    correctAnswer: 'Elephant',
    explanation: 'You correctly identified the word from the audio!',
    difficulty: Difficulty.BEGINNER,
    level: 1
  },
];

export const BADGES: Badge[] = [
  {
    id: 'b1',
    name: 'Word Explorer',
    icon: '🔍',
    description: 'Learn your first 3 words!',
    requirement: 3,
  },
  {
    id: 'b2',
    name: 'Talking Star',
    icon: '🎤',
    description: 'Perfectly pronounce 3 words!',
    requirement: 3,
  },
  {
    id: 'b3',
    name: 'Master Linguist',
    icon: '👑',
    description: 'Reach a score of 100 points!',
    requirement: 100,
  },
];
