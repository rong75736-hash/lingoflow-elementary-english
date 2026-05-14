/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  BrainCircuit, 
  MessageSquare, 
  Trophy, 
  ChevronRight, 
  CheckCircle2, 
  Volume2, 
  Sparkles,
  RefreshCcw,
  Send,
  User,
  GraduationCap
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

import confetti from 'canvas-confetti';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

import { VOCABULARY_LIST, EXERCISES, BADGES } from './constants';
import { Difficulty, ExerciseType, Message, UserStats } from './types';
import { chatWithMentor } from './services/geminiService';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [learnedWords, setLearnedWords] = useState<string[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);

  // Group exercises by level
  const levelExercises = EXERCISES.filter(e => e.level === currentLevel);
  // Group vocabulary by level
  const levelVocab = VOCABULARY_LIST.filter(v => v.level === currentLevel);

  const [exerciseAnswer, setExerciseAnswer] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [chatMessages, setChatMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi there! I'm Lingo, your super-friendly study buddy! 🌈 How are you doing today? Want to learn some cool new words or just have a fun chat?" }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [matchingSelected, setMatchingSelected] = useState<{ id: string, type: 'left' | 'right' } | null>(null);
  const [matchingSolved, setMatchingSolved] = useState<string[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    score: 0,
    wordsMastered: 0,
    exercisesCompleted: 0,
    pronunciationsPerfected: 0,
    badges: [],
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  // Auto-reset exercise index when level changes
  useEffect(() => {
    setCurrentExerciseIndex(0);
    setIsAnswered(false);
    setExerciseAnswer('');
  }, [currentLevel]);

  // Check for badge unlocks
  useEffect(() => {
    const newBadges = [...userStats.badges];
    let changed = false;

    BADGES.forEach(badge => {
      if (!newBadges.includes(badge.id)) {
        if (badge.id === 'b1' && learnedWords.length >= badge.requirement) {
          newBadges.push(badge.id);
          toast.success(`NEW BADGE: ${badge.name}! 🏅`, { 
            description: badge.description,
            icon: badge.icon 
          });
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFB347', '#FFD1DC', '#B0E0E6']
          });
          changed = true;
        }
        if (badge.id === 'b2' && userStats.pronunciationsPerfected >= badge.requirement) {
          newBadges.push(badge.id);
          toast.success(`NEW BADGE: ${badge.name}! 🏅`, { 
            description: badge.description,
            icon: badge.icon 
          });
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFB347', '#FFD1DC', '#B0E0E6']
          });
          changed = true;
        }
        if (badge.id === 'b3' && userStats.score >= badge.requirement) {
          newBadges.push(badge.id);
          toast.success(`NEW BADGE: ${badge.name}! 🏅`, { 
            description: badge.description,
            icon: badge.icon 
          });
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFB347', '#FFD1DC', '#B0E0E6']
          });
          changed = true;
        }
      }
    });

    if (changed) {
      setUserStats(prev => ({ ...prev, badges: newBadges }));
    }
  }, [learnedWords.length, userStats.score, userStats.badges, userStats.pronunciationsPerfected]);

  // Check for level completion
  useEffect(() => {
    const levelVocab = VOCABULARY_LIST.filter(v => v.level === currentLevel);
    const learnedInLevel = learnedWords.filter(id => VOCABULARY_LIST.find(v => v.id === id)?.level === currentLevel);
    
    if (levelVocab.length > 0 && learnedInLevel.length === levelVocab.length && currentLevel < 3) {
      toast("Level Mastered! 🌟", {
        description: `You've collected all words in Level ${currentLevel}. Ready for Level ${currentLevel + 1}?`,
        action: {
          label: `Level ${currentLevel + 1}`,
          onClick: () => setCurrentLevel(currentLevel + 1)
        },
      });
      confetti({
        particleCount: 100,
        spread: 160,
        origin: { y: 0.3 }
      });
    }
  }, [learnedWords, currentLevel]);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const toggleLearned = (id: string) => {
    const word = VOCABULARY_LIST.find(w => w.id === id);
    if (!word) return;

    if (!learnedWords.includes(id)) {
      setLearnedWords(prev => [...prev, id]);
      setUserStats(prev => ({ 
        ...prev, 
        score: prev.score + 10,
        wordsMastered: prev.wordsMastered + 1 
      }));
      toast.success(`Awesome! You collected the word "${word.word}"! +10 Points! ⭐`);
    } else {
      setLearnedWords(prev => prev.filter(w => w !== id));
      setUserStats(prev => ({ 
        ...prev, 
        score: Math.max(0, prev.score - 10),
        wordsMastered: Math.max(0, prev.wordsMastered - 1)
      }));
    }
  };

  const checkExercise = () => {
    const exercise = levelExercises[currentExerciseIndex];
    if (!exercise) return;
    const correct = exerciseAnswer.trim().toLowerCase() === exercise.correctAnswer.toLowerCase();
    setIsCorrect(correct);
    setIsAnswered(true);
    if (correct) {
      setUserStats(prev => ({ 
        ...prev, 
        score: prev.score + 20,
        exercisesCompleted: prev.exercisesCompleted + 1
      }));
      toast.success("Hooray! That's correct! +20 Points! 🎈");
    } else {
      toast.error("Oops! Let's try again! You can do it! 💪");
    }
  };

  const startListening = (targetWord: string) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in your browser. 😢");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript.toLowerCase();
      const isMatch = speechToText.includes(targetWord.toLowerCase());
      
      setIsListening(false);
      if (isMatch) {
        setUserStats(prev => ({ 
          ...prev, 
          score: prev.score + 15,
          pronunciationsPerfected: prev.pronunciationsPerfected + 1
        }));
        toast.success(`Perfectly said! "${targetWord}"! +15 Points! 🎤⭐`);
        // Check for b2 badge logic if needed here or in useEffect
        if (!userStats.badges.includes('b2')) {
           // We'll trust the useEffect to handle state-based unlocks if we track pronunciations
        }
      } else {
        toast.error(`I heard "${speechToText}". Let's try again! You got this! 🔊`);
      }
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      console.error('Speech recognition error', event.error);
      toast.error("Oh no! I couldn't hear you. Please try again! 🎙️");
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  const nextExercise = () => {
    setIsAnswered(false);
    setExerciseAnswer('');
    setMatchingSolved([]);
    setMatchingSelected(null);
    setCurrentExerciseIndex((prev) => (prev + 1) % levelExercises.length);
  };

  const handleMatchingClick = (id: string, type: 'left' | 'right') => {
    const exercise = levelExercises[currentExerciseIndex];
    if (!exercise || isAnswered) return;

    if (!matchingSelected) {
      setMatchingSelected({ id, type });
      return;
    }

    if (matchingSelected.type === type) {
      setMatchingSelected({ id, type });
      return;
    }

    // Try to match
    const leftId = type === 'left' ? id : matchingSelected.id;
    const rightVal = type === 'right' ? id : matchingSelected.id;

    const pair = exercise.pairs?.find(p => p.id === leftId);
    if (pair && pair.right === rightVal) {
      setMatchingSolved(prev => [...prev, leftId]);
      setMatchingSelected(null);
      toast.success("Match! ✨");

      if (matchingSolved.length + 1 === exercise.pairs?.length) {
        setExerciseAnswer(exercise.correctAnswer);
        setIsCorrect(true);
        setIsAnswered(true);
        setUserStats(prev => ({ 
          ...prev, 
          score: prev.score + 30,
          exercisesCompleted: prev.exercisesCompleted + 1
        }));
        toast.success("Perfect Match! +30 Points! 🏆");
      }
    } else {
      setMatchingSelected(null);
      toast.error("Not quite! Try again! 💫");
    }
  };

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    const userMessage: Message = { role: 'user', content: userInput };
    setChatMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setIsTyping(true);

    try {
      const response = await chatWithMentor([...chatMessages, userMessage]);
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error(error);
      toast.error("Lingo is taking a nap. Try again in a bit! 💤");
    } finally {
      setIsTyping(false);
    }
  };

  const progress = (learnedWords.length / VOCABULARY_LIST.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center selection:bg-primary/30 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px] -z-10" />
      
      <header className="w-full border-b-4 border-primary/20 bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 10, scale: 1.1 }}
              className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-cartoon"
            >
              <GraduationCap size={28} />
            </motion.div>
            <h1 className="text-3xl font-bold text-primary font-heading tracking-wide">LingoFlow</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 bg-muted/50 p-2 rounded-2xl border-2 border-primary/10">
              <span className="text-xs font-bold text-primary px-2 uppercase tracking-tighter">Level {currentLevel}</span>
              <div className="flex gap-1">
                {[1, 2, 3].map(lvl => (
                  <Button 
                    key={lvl} 
                    size="sm" 
                    variant={currentLevel === lvl ? "default" : "ghost"}
                    className={`h-8 w-8 p-0 rounded-lg font-bold ${currentLevel === lvl ? 'shadow-sm' : ''}`}
                    onClick={() => setCurrentLevel(lvl)}
                  >
                    {lvl}
                  </Button>
                ))}
              </div>
            </div>
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs text-primary font-bold uppercase tracking-widest">Score: {userStats.score}</span>
              <div className="flex items-center gap-2">
                <Progress value={progress} className="w-32 h-3 bg-secondary rounded-full overflow-hidden border border-primary/10 shadow-inner" />
                <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
              </div>
            </div>
            <Avatar className="h-12 w-12 border-4 border-primary/20 shadow-cartoon">
              <AvatarImage src="https://api.dicebear.com/7.x/adventurer/svg?seed=Lucky" />
              <AvatarFallback>Kid</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl px-4 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-12">
          <div className="flex justify-center">
            <TabsList className="bg-white border-4 border-primary/10 p-2 rounded-[2rem] h-auto shadow-cartoon">
              <TabsTrigger value="dashboard" className="px-8 py-3 rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
                <div className="flex items-center gap-2">
                  <Trophy size={20} />
                  <span className="font-bold">Home</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="vocabulary" className="px-8 py-3 rounded-full data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground transition-all">
                <div className="flex items-center gap-2">
                  <BookOpen size={20} />
                  <span className="font-bold">Words</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="exercises" className="px-8 py-3 rounded-full data-[state=active]:bg-accent data-[state=active]:text-accent-foreground transition-all">
                <div className="flex items-center gap-2">
                  <BrainCircuit size={20} />
                  <span className="font-bold">Games</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="partner" className="px-8 py-3 rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
                <div className="flex items-center gap-2">
                  <MessageSquare size={20} />
                  <span className="font-bold">Chat</span>
                </div>
              </TabsTrigger>
            </TabsList>
          </div>

          <AnimatePresence mode="wait">
            {/* Dashboard */}
            <TabsContent value="dashboard" key="dashboard">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="grid gap-8 md:grid-cols-3"
              >
                <Card className="md:col-span-2 overflow-hidden border-none shadow-2xl bg-gradient-to-br from-primary to-orange-400 text-primary-foreground rounded-[3rem]">
                  <CardHeader className="pb-2 p-10">
                    <CardTitle className="text-4xl font-heading flex items-center gap-4">
                      High Five, Learner! ✋ <Sparkles className="text-yellow-300 animate-bounce" />
                    </CardTitle>
                    <CardDescription className="text-primary-foreground/90 text-xl font-medium">
                      You are in Level {currentLevel}! Let's learn something new.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="px-10 pb-10">
                    <div className="bg-white/20 backdrop-blur-md rounded-[2rem] p-8 border-4 border-white/30 shadow-inner">
                      <h3 className="text-sm font-bold uppercase tracking-widest mb-6 opacity-90">Level Progress</h3>
                      <div className="flex items-center justify-between mb-3 text-lg font-bold">
                        <span>Words in Level {currentLevel}</span>
                        <span>{learnedWords.filter(id => VOCABULARY_LIST.find(v => v.id === id)?.level === currentLevel).length}/{levelVocab.length} ⭐</span>
                      </div>
                      <Progress value={(learnedWords.filter(id => VOCABULARY_LIST.find(v => v.id === id)?.level === currentLevel).length / Math.max(1, levelVocab.length)) * 100} className="h-6 bg-white/20 rounded-full" />
                    </div>
                  </CardContent>
                  <CardFooter className="bg-black/10 p-6 flex justify-center">
                    <Button 
                      variant="secondary" 
                      size="lg"
                      onClick={() => setActiveTab('vocabulary')} 
                      className="rounded-full cartoon-button px-10 py-8 text-xl shadow-xl hover:scale-105 transition-transform"
                    >
                      Start Level {currentLevel}! 🚀
                    </Button>
                  </CardFooter>
                </Card>

                <div className="space-y-8">
                  <Card className="cartoon-card bg-white/80 backdrop-blur-sm border-2 border-primary/10 overflow-hidden">
                    <div className="bg-secondary/20 p-4 border-b-2 border-secondary/10">
                      <CardTitle className="text-xl font-heading text-secondary-foreground flex items-center gap-2">
                        <Trophy size={18} /> My Badges
                      </CardTitle>
                    </div>
                    <CardContent className="space-y-4 p-6">
                      {BADGES.map(badge => (
                        <motion.div 
                          key={badge.id} 
                          whileHover={{ scale: 1.02 }}
                          className={`flex justify-between items-center p-4 rounded-2xl shadow-sm transition-all border-2 ${userStats.badges.includes(badge.id) ? 'bg-white border-yellow-300 scale-100 opacity-100' : 'bg-gray-100/50 border-transparent scale-95 opacity-50 grayscale'}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-sm ${userStats.badges.includes(badge.id) ? 'bg-yellow-400' : 'bg-gray-300'}`}>
                              {userStats.badges.includes(badge.id) ? badge.icon : '❓'}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold">{badge.name}</span>
                              <span className="text-xs text-muted-foreground">{badge.description}</span>
                            </div>
                          </div>
                          {userStats.badges.includes(badge.id) && <Badge className="bg-green-500 animate-in fade-in zoom-in">Earned!</Badge>}
                        </motion.div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            </TabsContent>

            {/* Vocabulary */}
            <TabsContent value="vocabulary" key="vocabulary">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-4xl font-bold font-heading text-primary">Level {currentLevel} Word Bank 💎</h2>
                  <p className="text-muted-foreground text-lg">Collect all the words in this level!</p>
                </div>

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {levelVocab.map((item) => (
                    <Card key={item.id} className={`cartoon-card group h-full ${learnedWords.includes(item.id) ? 'bg-green-50' : 'bg-white'}`}>
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <Badge variant="secondary" className="px-3 py-1 rounded-full bg-accent text-accent-foreground font-bold">{item.category}</Badge>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className={`rounded-full w-12 h-12 ${learnedWords.includes(item.id) ? 'text-green-500 scale-110' : 'text-muted-foreground hover:text-primary'} transition-all`}
                            onClick={() => toggleLearned(item.id)}
                          >
                            <CheckCircle2 size={28} fill={learnedWords.includes(item.id) ? 'currentColor' : 'none'} />
                          </Button>
                        </div>
                        <CardTitle className="text-3xl font-heading mt-4 text-primary">{item.word}</CardTitle>
                        <CardDescription className="font-mono text-sm bg-muted/50 w-fit px-3 py-1 rounded-full">{item.phonetic}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-4">
                        <p className="text-lg leading-relaxed font-medium text-foreground/80">{item.definition}</p>
                        <div className="bg-primary/10 p-5 rounded-3xl italic text-sm border-2 border-dashed border-primary/30">
                          " {item.example} "
                        </div>
                        <Button 
                          variant="secondary" 
                          className="w-full rounded-full gap-2 font-bold"
                          onClick={() => speak(item.word)}
                        >
                          <Volume2 size={18} /> Hear Word
                        </Button>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          variant={isListening ? "default" : "outline"} 
                          className={`w-full rounded-full h-12 border-2 gap-2 font-bold transition-all ${isListening ? 'bg-red-500 animate-pulse border-red-600 text-white' : 'border-primary/20 hover:bg-primary/10'}`}
                          onClick={() => startListening(item.word)}
                          disabled={isListening}
                        >
                          {isListening ? "Listening..." : "Speak It Out Loud!"}
                          <Volume2 size={20} className={isListening ? "text-white" : "text-primary"} />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </motion.div>
            </TabsContent>

            {/* Exercises */}
            <TabsContent value="exercises" key="exercises">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="max-w-2xl mx-auto"
              >
                {levelExercises.length > 0 ? (
                  <Card className="cartoon-card border-none overflow-hidden bg-white">
                    <header className="bg-accent/40 p-10 text-center relative">
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-primary px-4 py-1">Game {currentExerciseIndex + 1} / {levelExercises.length}</Badge>
                      </div>
                      <CardTitle className="text-3xl font-heading leading-tight pt-4">
                        {levelExercises[currentExerciseIndex].question}
                      </CardTitle>
                    </header>
                    <CardContent className="p-10">
                      {levelExercises[currentExerciseIndex].type === ExerciseType.MULTIPLE_CHOICE && (
                        <div className="grid gap-4">
                          {levelExercises[currentExerciseIndex].options?.map((option) => (
                            <Button
                              key={option}
                              variant={exerciseAnswer === option ? 'default' : 'outline'}
                              className={`h-20 text-xl rounded-[2rem] border-4 cartoon-button ${isAnswered && option === levelExercises[currentExerciseIndex].correctAnswer ? 'bg-green-400 border-green-600 text-white' : ''} ${isAnswered && exerciseAnswer === option && option !== levelExercises[currentExerciseIndex].correctAnswer ? 'bg-red-400 border-red-600 text-white' : ''}`}
                              onClick={() => !isAnswered && setExerciseAnswer(option)}
                              disabled={isAnswered}
                            >
                              <span className="text-3xl mr-4">✨</span>
                              {option}
                            </Button>
                          ))}
                        </div>
                      )}

                      {(levelExercises[currentExerciseIndex].type === ExerciseType.FILL_IN_BLANKS || 
                        levelExercises[currentExerciseIndex].type === ExerciseType.SENTENCE_CONSTRUCTION) && (
                        <div className="space-y-6">
                          <Input 
                            placeholder="Type your answer here..." 
                            className="h-20 text-2xl rounded-[2rem] text-center border-4 border-primary/20 focus:border-primary shadow-inner"
                            value={exerciseAnswer}
                            onChange={(e) => setExerciseAnswer(e.target.value)}
                            disabled={isAnswered}
                            onKeyDown={(e) => e.key === 'Enter' && checkExercise()}
                          />
                        </div>
                      )}

                      {levelExercises[currentExerciseIndex].type === ExerciseType.MATCHING && (
                        <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-4">
                            {levelExercises[currentExerciseIndex].pairs?.map(pair => (
                              <Button
                                key={`left-${pair.id}`}
                                variant={matchingSelected?.id === pair.id && matchingSelected.type === 'left' ? 'default' : 'outline'}
                                className={`w-full h-16 rounded-2xl text-lg font-bold border-4 ${matchingSolved.includes(pair.id) ? 'bg-green-100 border-green-500 opacity-50' : 'cartoon-button'}`}
                                disabled={matchingSolved.includes(pair.id) || isAnswered}
                                onClick={() => handleMatchingClick(pair.id, 'left')}
                              >
                                {pair.left}
                              </Button>
                            ))}
                          </div>
                          <div className="space-y-4">
                            {levelExercises[currentExerciseIndex].pairs?.map(pair => (
                              <Button
                                key={`right-${pair.id}`}
                                variant={matchingSelected?.id === pair.right && matchingSelected.type === 'right' ? 'default' : 'outline'}
                                className={`w-full h-16 rounded-2xl text-lg font-bold border-4 ${matchingSolved.includes(pair.id) ? 'bg-green-100 border-green-500 opacity-50' : 'cartoon-button'}`}
                                disabled={matchingSolved.includes(pair.id) || isAnswered}
                                onClick={() => handleMatchingClick(pair.right, 'right')}
                              >
                                {pair.right}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}

                      {levelExercises[currentExerciseIndex].type === ExerciseType.LISTENING && (
                        <div className="space-y-6">
                          <div className="flex justify-center">
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Button 
                                size="lg" 
                                className="w-32 h-32 rounded-full shadow-cartoon animate-pulse flex flex-col gap-2"
                                onClick={() => speak(levelExercises[currentExerciseIndex].correctAnswer)}
                              >
                                <Volume2 size={48} />
                                <span className="text-xs font-bold">LISTEN</span>
                              </Button>
                            </motion.div>
                          </div>
                          <Input 
                            placeholder="What word did you hear?" 
                            className="h-20 text-2xl rounded-[2rem] text-center border-4 border-primary/20 focus:border-primary shadow-inner"
                            value={exerciseAnswer}
                            onChange={(e) => setExerciseAnswer(e.target.value)}
                            disabled={isAnswered}
                            onKeyDown={(e) => e.key === 'Enter' && checkExercise()}
                          />
                        </div>
                      )}

                      {isAnswered && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`mt-10 p-8 rounded-[2.5rem] border-4 ${isCorrect ? 'bg-green-100 border-green-300 text-green-950' : 'bg-red-100 border-red-300 text-red-950'}`}
                        >
                          <h4 className="text-2xl font-heading flex items-center gap-3 mb-3">
                            {isCorrect ? 'Fantastic! 🎉' : 'Keep Trying! 🌈'}
                          </h4>
                          <p className="text-lg font-medium opacity-90">{levelExercises[currentExerciseIndex].explanation}</p>
                        </motion.div>
                      )}
                    </CardContent>
                    <CardFooter className="p-10 bg-accent/10 border-t-4 border-accent/20">
                      {!isAnswered ? (
                        <Button 
                          size="lg" 
                          className="w-full h-20 text-2xl rounded-[2rem] cartoon-button shadow-xl" 
                          onClick={checkExercise} 
                          disabled={!exerciseAnswer}
                        >
                          Check My Work! ✅
                        </Button>
                      ) : (
                        <Button 
                          size="lg" 
                          className="w-full h-20 text-2xl rounded-[2rem] cartoon-button shadow-xl" 
                          variant="secondary" 
                          onClick={nextExercise}
                        >
                          Play Next Game! 🎮
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                ) : (
                  <Card className="cartoon-card p-10 text-center space-y-6">
                    <div className="text-6xl">🚧</div>
                    <h2 className="text-3xl font-heading">More Games Coming Soon!</h2>
                    <p className="text-lg text-muted-foreground">We are preparing more Level {currentLevel} games for you!</p>
                    <Button size="lg" className="rounded-full cartoon-button" onClick={() => setCurrentLevel(1)}>Go back to Level 1</Button>
                  </Card>
                )}
              </motion.div>
            </TabsContent>

            {/* Practice Partner */}
            <TabsContent value="partner" key="partner">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="max-w-4xl mx-auto h-[700px] flex flex-col bg-white border-4 border-primary/20 rounded-[3rem] shadow-2xl overflow-hidden"
              >
                <div className="bg-primary p-6 text-primary-foreground flex items-center justify-between border-b-4 border-black/10">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 border-4 border-white/30 shadow-lg">
                      <AvatarImage src={`https://api.dicebear.com/7.x/bottts/svg?seed=LingoKids`} />
                      <AvatarFallback>L</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-2xl font-heading">Lingo Buddy</h3>
                      <div className="flex items-center gap-2 text-sm font-bold bg-white/20 px-3 py-0.5 rounded-full mt-1 w-fit">
                        <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,1)]" />
                        Online & Ready to Talk!
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20 w-12 h-12" onClick={() => setChatMessages([{ role: 'assistant', content: "Hi! I'm Lingo! Let's talk about something fun!" }])}>
                    <RefreshCcw size={24} />
                  </Button>
                </div>

                <ScrollArea className="flex-1 p-8 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat" ref={scrollRef}>
                  <div className="space-y-8">
                    {chatMessages.map((msg, i) => (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[85%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          <Avatar className={`h-12 w-12 mt-1 border-4 shadow-md ${msg.role === 'user' ? 'border-primary/30' : 'border-secondary/30'}`}>
                            <AvatarImage src={msg.role === 'user' ? `https://api.dicebear.com/7.x/adventurer/svg?seed=Lucky` : `https://api.dicebear.com/7.x/bottts/svg?seed=LingoKids`} />
                            <AvatarFallback>{msg.role === 'user' ? 'U' : 'L'}</AvatarFallback>
                          </Avatar>
                          <div className={`p-6 rounded-[2.5rem] shadow-cartoon border-2 ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-none border-primary/20' : 'bg-white text-foreground rounded-tl-none border-secondary/20'}`}>
                            <div className="markdown-body text-lg leading-relaxed font-medium">
                              <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-white border-4 border-secondary/20 p-5 rounded-[2rem] rounded-tl-none shadow-cartoon flex gap-2">
                          <span className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-2.5 h-2.5 bg-secondary rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-2.5 h-2.5 bg-accent rounded-full animate-bounce" />
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                <div className="p-6 border-t-4 border-primary/10 bg-white">
                  <form 
                    className="flex gap-4" 
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  >
                    <Input 
                      placeholder="Type a message to your buddy..." 
                      className="rounded-[2.5rem] h-16 text-xl px-8 shadow-inner border-4 border-primary/10 focus:border-primary transition-all"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      disabled={isTyping}
                    />
                    <Button type="submit" className="rounded-full w-16 h-16 cartoon-button shadow-xl flex-shrink-0" disabled={!userInput.trim() || isTyping}>
                      <Send size={28} />
                    </Button>
                  </form>
                </div>
              </motion.div>
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </main>

      <footer className="w-full py-12 border-t-4 border-primary/10 bg-card mt-auto text-center">
        <p className="text-xl font-heading text-primary flex items-center justify-center gap-3">
          Made with 💖 for Future Geniuses! <Sparkles size={24} className="text-orange-400" />
        </p>
      </footer>
      <Toaster position="top-center" richColors />
    </div>
  );
}

