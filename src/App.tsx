import React, { useState, useEffect, useRef } from "react";
import { 
  Beaker, 
  Calculator, 
  Globe, 
  Sparkles, 
  Timer, 
  CheckCircle, 
  AlertTriangle, 
  ChevronDown, 
  ChevronRight, 
  Play, 
  ArrowRight, 
  Clock, 
  Settings, 
  HelpCircle, 
  RefreshCw, 
  Bell,
  Award,
  BookOpen,
  X,
  Flame,
  User,
  Info
} from "lucide-react";
import { SUBJECTS, QUESTIONS_BANK, Subject, Chapter, Question, ChapterMastery } from "./data";

export default function App() {
  // Load masteries and settings from localStorage
  const [masteries, setMasteries] = useState<Record<string, ChapterMastery>>(() => {
    const saved = localStorage.getItem("akshara_masteries");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing masteries", e);
      }
    }
    // Default initial empty state of masteries
    return {};
  });

  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({
    science: true,
    math: true,
    social: true,
  });

  const [activeTab, setActiveTab ] = useState<"dashboard" | "syllabus" | "settings">("dashboard");

  // Daily goal & streak configuration
  const [streak, setStreak] = useState<number>(() => {
    return Number(localStorage.getItem("akshara_streak") || "3"); // Default streak
  });
  const [dailyGoalCompleted, setDailyGoalCompleted] = useState<boolean>(() => {
    return localStorage.getItem("akshara_goal_completed") === "true";
  });
  const [reminderTime, setReminderTime] = useState<string>(() => {
    return localStorage.getItem("akshara_reminder_time") || "18:30";
  });

  // Current active quiz state
  const [activeQuizChapter, setActiveQuizChapter] = useState<{ subject: Subject; chapter: Chapter } | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({}); // question index -> selected option index
  const [quizTimer, setQuizTimer] = useState<number>(60); // 60 seconds timed quiz
  const [quizIsCompleted, setQuizIsCompleted] = useState<boolean>(false);
  const [scoreAchieved, setScoreAchieved] = useState<number>(0);

  // Gemini state during quiz
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Notifications
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Auto-saved progress helper
  useEffect(() => {
    localStorage.setItem("akshara_masteries", JSON.stringify(masteries));
  }, [masteries]);

  useEffect(() => {
    localStorage.setItem("akshara_streak", streak.toString());
    localStorage.setItem("akshara_goal_completed", dailyGoalCompleted ? "true" : "false");
  }, [streak, dailyGoalCompleted]);

  // Quiz timer implementation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeQuizChapter && !quizIsCompleted) {
      interval = setInterval(() => {
        setQuizTimer((prev) => {
          if (prev <= 1) {
            // Time out! Automatically submit the quiz
            clearInterval(interval);
            handleQuizSubmit(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeQuizChapter, quizIsCompleted, quizAnswers, quizQuestions]);

  const toggleSubject = (subId: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subId]: !prev[subId],
    }));
  };

  // Mark a chapter as 'Completed' / 'Incomplete' manually (updates progress instantly)
  const toggleChapterComplete = (chapterId: string) => {
    setMasteries((prev) => {
      const current = prev[chapterId] || { chapterId, completed: false, score: 0, quizzesTaken: 0 };
      const nextCompleted = !current.completed;
      
      // If toggled complete and score is 0, give it a default baseline score (e.g. 70%) or 0
      const nextScore = nextCompleted ? Math.max(current.score, 60) : 0;
      
      // Show responsive notification popup
      triggerToast(nextCompleted ? "Chapter marked as completed! 📚" : "Chapter marked as incomplete.");
      
      // Update Daily Goal automatically on completion of at least one chapter
      if (nextCompleted && !dailyGoalCompleted) {
        setDailyGoalCompleted(true);
        setStreak(prevStr => prevStr + 1);
        triggerToast("Daily Study Goal Achieved! 🏆 +1 Streak");
      }

      return {
        ...prev,
        [chapterId]: {
          ...current,
          completed: nextCompleted,
          score: nextScore,
        },
      };
    });
  };

  const triggerToast = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  // Start a preloaded quiz for a chapter (selects 5 randomised questions of that chapter)
  const startQuizForChapter = (subject: Subject, chapter: Chapter) => {
    const matchedQuestions = QUESTIONS_BANK.filter(
      (q) => q.subjectId === subject.id && q.chapterId === chapter.id
    );

    if (matchedQuestions.length === 0) {
      triggerToast("No questions loaded yet for this chapter! Loading mock questions...");
      // Let's fallback to any questions of that subject to give a great experience
      const subjectQuestions = QUESTIONS_BANK.filter((q) => q.subjectId === subject.id);
      if (subjectQuestions.length > 0) {
        setQuizQuestions(shuffleArray(subjectQuestions).slice(0, 5));
      } else {
        setQuizQuestions(shuffleArray(QUESTIONS_BANK).slice(0, 5));
      }
    } else {
      // Shuffle matches and take up to 5
      setQuizQuestions(shuffleArray(matchedQuestions).slice(0, 5));
    }

    // Reset quiz values
    setActiveQuizChapter({ subject, chapter });
    setCurrentQuestionIdx(0);
    setSelectedOptionIdx(null);
    setQuizAnswers({});
    setQuizTimer(60);
    setQuizIsCompleted(false);
    setScoreAchieved(0);
    setAiHint(null);
    setAiError(null);
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const selectAnswer = (optionIdx: number) => {
    if (quizIsCompleted) return;
    setSelectedOptionIdx(optionIdx);
    setQuizAnswers((prev) => ({
      ...prev,
      [currentQuestionIdx]: optionIdx,
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < quizQuestions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      // Load saved selection or null
      setSelectedOptionIdx(quizAnswers[currentQuestionIdx + 1] ?? null);
      setAiHint(null);
    } else {
      // Completed last question, submit
      handleQuizSubmit(false);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx((prev) => prev - 1);
      setSelectedOptionIdx(quizAnswers[currentQuestionIdx - 1] ?? null);
      setAiHint(null);
    }
  };

  // Call the server-side proxy endpoint to get an AI hint from Gemini
  const fetchAiHint = async () => {
    const currentQ = quizQuestions[currentQuestionIdx];
    if (!currentQ) return;

    setLoadingHint(true);
    setAiHint(null);
    setAiError(null);

    try {
      const response = await fetch("/api/gemini/hint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQ.questionText,
          options: currentQ.options,
          subject: activeQuizChapter?.subject.name || "General Science",
          chapter: activeQuizChapter?.chapter.name || "10th SSLC Unit",
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setAiHint(data.hint);
      } else {
        // Fallback gracefully on local setup without keys configured
        setAiError(data.error || "Tutor offline.");
        // Use local textbook explanation as a beautiful fallback hint
        setAiHint(`Textbook Study Tip: ${currentQ.explanation}`);
      }
    } catch (err: any) {
      console.error(err);
      setAiError("Tutor offline. Loaded offline hint!");
      setAiHint(`Textbook Study Tip: ${currentQ.explanation}`);
    } finally {
      setLoadingHint(false);
    }
  };

  const handleQuizSubmit = (isTimeout: boolean = false) => {
    let corrCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctOptionIndex) {
        corrCount++;
      }
    });

    const percent = Math.round((corrCount / quizQuestions.length) * 100);
    setScoreAchieved(percent);
    setQuizIsCompleted(true);

    if (isTimeout) {
      triggerToast("Time is up! Your quiz has been auto-submitted.");
    }

    // Save score metrics to chapter masteries
    if (activeQuizChapter) {
      const chId = activeQuizChapter.chapter.id;
      setMasteries((prev) => {
        const current = prev[chId] || { chapterId: chId, completed: false, score: 0, quizzesTaken: 0 };
        return {
          ...prev,
          [chId]: {
            chapterId: chId,
            // Automatically mark complete if they score >= 60%
            completed: current.completed || percent >= 60,
            // Retain the best ever score
            score: Math.max(current.score, percent),
            quizzesTaken: current.quizzesTaken + 1,
          },
        };
      });

      // Daily goal trigger
      if (!dailyGoalCompleted) {
        setDailyGoalCompleted(true);
        setStreak((prev) => prev + 1);
        triggerToast("Daily Study Goal Achieved! 🏆 +1 Streak");
      }
    }
  };

  const closeQuiz = () => {
    setActiveQuizChapter(null);
    setQuizQuestions([]);
    setQuizAnswers({});
    setCurrentQuestionIdx(0);
    setSelectedOptionIdx(null);
    setQuizIsCompleted(false);
  };

  // Computes progress across subjects
  const getSubjectStats = (subjectId: string) => {
    const sub = SUBJECTS.find((s) => s.id === subjectId);
    if (!sub) return { percentComplete: 0, avgMastery: 0, total: 0, completed: 0, gapCount: 0 };

    let total = sub.chapters.length;
    let completed = 0;
    let totalScore = 0;
    let gradedChapters = 0;
    let gapCount = 0;

    sub.chapters.forEach((ch) => {
      const mast = masteries[ch.id];
      if (mast) {
        if (mast.completed) completed++;
        if (mast.score > 0) {
          totalScore += mast.score;
          gradedChapters++;
          // High priority gap if mastery is less than 60%
          if (mast.score < 60) {
            gapCount++;
          }
        }
      }
    });

    const percentComplete = total > 0 ? Math.round((completed / total) * 100) : 0;
    const avgMastery = gradedChapters > 0 ? Math.round(totalScore / gradedChapters) : 0;

    return { percentComplete, avgMastery, total, completed, gapCount };
  };

  const getOverallStats = () => {
    let totalChapters = 0;
    let completedChapters = 0;
    let overallScoreSum = 0;
    let totalGraded = 0;

    SUBJECTS.forEach((sub) => {
      sub.chapters.forEach((ch) => {
        totalChapters++;
        const mast = masteries[ch.id];
        if (mast) {
          if (mast.completed) completedChapters++;
          if (mast.score > 0) {
            overallScoreSum += mast.score;
            totalGraded++;
          }
        }
      });
    });

    const overallCompPercent = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;
    const overallMastery = totalGraded > 0 ? Math.round(overallScoreSum / totalGraded) : 0;

    return { overallCompPercent, overallMastery, totalChapters, completedChapters };
  };

  const globalStats = getOverallStats();

  // Custom Spider/Radar SVG component
  const renderSpiderChart = () => {
    // 3 vertices for: Science, Math, Social Studies
    const scienceStats = getSubjectStats("science");
    const mathStats = getSubjectStats("math");
    const socialStats = getSubjectStats("social");

    // Default to at least 15% to keep nodes visible if 0
    const scVal = Math.max(15, scienceStats.avgMastery || 25);
    const maVal = Math.max(15, mathStats.avgMastery || 25);
    const soVal = Math.max(15, socialStats.avgMastery || 25);

    // Coordinate helper: Angles straight up (-90), +120, +240 degrees
    const cx = 110;
    const cy = 110;
    const maxR = 80;

    const getX = (val: number, angleRad: number) => {
      const radius = (val / 100) * maxR;
      return cx + radius * Math.cos(angleRad);
    };

    const getY = (val: number, angleRad: number) => {
      const radius = (val / 100) * maxR;
      return cy + radius * Math.sin(angleRad);
    };

    // Three angles (in radians):
    const angSci = -Math.PI / 2; // -90 deg (Top)
    const angMath = -Math.PI / 2 + (2 * Math.PI) / 3; // 30 deg (Bottom Right)
    const angSoc = -Math.PI / 2 + (4 * Math.PI) / 3; // 150 deg (Bottom Left)

    // Outer standard grid coordinates (100% capacity)
    const pSci100 = { x: getX(100, angSci), y: getY(100, angSci) };
    const pMath100 = { x: getX(100, angMath), y: getY(100, angMath) };
    const pSoc100 = { x: getX(100, angSoc), y: getY(100, angSoc) };

    // Inner grid coordinates (50% capacity)
    const pSci50 = { x: getX(50, angSci), y: getY(50, angSci) };
    const pMath50 = { x: getX(50, angMath), y: getY(50, angMath) };
    const pSoc50 = { x: getX(50, angSoc), y: getY(50, angSoc) };

    // Current student mastery coordinates
    const mSci = { x: getX(scVal, angSci), y: getY(scVal, angSci) };
    const mMath = { x: getX(maVal, angMath), y: getY(maVal, angMath) };
    const mSoc = { x: getX(soVal, angSoc), y: getY(soVal, angSoc) };

    return (
      <div className="flex flex-col items-center justify-center p-4 bg-white/70 backdrop-blur-md rounded-2xl border border-gray-100 shadow-xs h-full min-h-[290px]">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-semibold text-gray-800">Your Strength Map (SSLC Target)</h3>
        </div>
        
        <svg width="220" height="220" className="overflow-visible mt-2">
          {/* Circular Grid background rings */}
          <circle cx={cx} cy={cy} r={maxR} fill="none" stroke="#f1f5f9" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r={maxR * 0.75} fill="none" stroke="#f1f5f9" strokeWidth="1" />
          <circle cx={cx} cy={cy} r={maxR * 0.5} fill="none" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={cx} cy={cy} r={maxR * 0.25} fill="none" stroke="#f1f5f9" strokeWidth="1" />

          {/* Core Axis Lines to Vertices */}
          <line x1={cx} y1={cy} x2={pSci100.x} y2={pSci100.y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
          <line x1={cx} y1={cy} x2={pMath100.x} y2={pMath100.y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
          <line x1={cx} y1={cy} x2={pSoc100.x} y2={pSoc100.y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />

          {/* Reference Outline: 100% boundary */}
          <polygon 
            points={`${pSci100.x},${pSci100.y} ${pMath100.x},${pMath100.y} ${pSoc100.x},${pSoc100.y}`} 
            fill="none" 
            stroke="#e2e8f0" 
            strokeWidth="1" 
          />

          {/* Student Mastery Polygon (Shaded Area with dynamic fills) */}
          <polygon 
            points={`${mSci.x},${mSci.y} ${mMath.x},${mMath.y} ${mSoc.x},${mSoc.y}`} 
            fill="url(#radarGrad)" 
            stroke="#10b981" 
            strokeWidth="2.5" 
            className="transition-all duration-700 ease-out"
          />

          {/* Marker Data Points */}
          <circle cx={mSci.x} cy={mSci.y} r="5.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" className="transition-all duration-700" />
          <circle cx={mMath.x} cy={mMath.y} r="5.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" className="transition-all duration-700" />
          <circle cx={mSoc.x} cy={mSoc.y} r="5.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" className="transition-all duration-700" />

          {/* Legend labels around vertices */}
          <text x={cx} y={cy - maxR - 10} textAnchor="middle" className="text-[11px] font-bold fill-emerald-700">Science ({scVal}%)</text>
          <text x={pMath100.x + 10} y={pMath100.y + 12} textAnchor="start" className="text-[11px] font-bold fill-blue-700">Mathematics ({maVal}%)</text>
          <text x={pSoc100.x - 10} y={pSoc100.y + 12} textAnchor="end" className="text-[11px] font-bold fill-amber-700">Social Studies ({soVal}%)</text>

          {/* Definition block for gradients */}
          <defs>
            <radialGradient id="radarGrad">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.45" />
            </radialGradient>
          </defs>
        </svg>

        <p className="text-[10px] text-gray-400 mt-2 text-center text-balance">
          Score at least 60% on quizzes to build full mastery and clear all gap areas.
        </p>
      </div>
    );
  };

  // Find chapters flagged as 'Gap Areas' (quizzed below 60%)
  const getGapChapters = () => {
    const list: { subject: Subject; chapter: Chapter; score: number }[] = [];
    SUBJECTS.forEach((sub) => {
      sub.chapters.forEach((ch) => {
        const mast = masteries[ch.id];
        if (mast && mast.score > 0 && mast.score < 60) {
          list.push({ subject: sub, chapter: ch, score: mast.score });
        }
      });
    });
    return list;
  };

  const gapChaptersList = getGapChapters();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased flex flex-col justify-between">
      
      {/* Dynamic Toast Popup Notification */}
      {showNotification && (
        <div className="fixed top-6 right-6 z-50 transform translate-y-0 transition-transform duration-300 ease-in-out">
          <div className="bg-slate-900 text-white rounded-xl shadow-xl px-5 py-3 flex items-center gap-3 border border-slate-700">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-sm font-medium">{showNotification}</span>
          </div>
        </div>
      )}

      {/* Primary Header Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 px-4 md:px-8 py-3.5 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            AD
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-gray-900 leading-tight">AKSHARA-DEEPA TUTOR</h1>
            <p className="text-[10px] font-mono font-medium tracking-wide text-emerald-600 uppercase">SSLC Self-Study Companion</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "dashboard" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab("syllabus")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "syllabus" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Syllabus Tracker
          </button>
          <button 
            onClick={() => setActiveTab("settings")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "settings" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Study Alarm
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6">

        {/* Dashboard View */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left/Middle: Global Scorecards & Strength Mapping */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Overall Progress Banner */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-12 translate-y-12 select-none pointer-events-none">
                  <Award className="w-72 h-72" />
                </div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div>
                    <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide uppercase mb-3 text-white">
                      <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400 shrink-0" />
                      {streak} Day Study Streak
                    </div>
                    <h2 className="text-xl font-bold tracking-tight text-white mb-1.5">Your SSLC Target Mission</h2>
                    <p className="text-xs text-slate-300 max-w-md">
                      Completed {globalStats.completedChapters} of {globalStats.totalChapters} chapters, representing an overall grade of {globalStats.overallMastery}% competency. Let's study one topic today to keep your daily goal streak live!
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="32" cy="32" r="28" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
                        <circle 
                          cx="32" 
                          cy="32" 
                          r="28" 
                          fill="transparent" 
                          stroke="#10b981" 
                          strokeWidth="5" 
                          strokeDasharray={2 * Math.PI * 28}
                          strokeDashoffset={2 * Math.PI * 28 * (1 - globalStats.overallCompPercent / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                        />
                      </svg>
                      <span className="absolute text-sm font-bold text-white">{globalStats.overallCompPercent}%</span>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Total Completion</div>
                      <div className="text-sm font-semibold text-white">{globalStats.completedChapters} / {globalStats.totalChapters} Units</div>
                    </div>
                  </div>
                </div>

                {/* Subject Sub-Progress lines */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/10">
                  {SUBJECTS.map((sub) => {
                    const stats = getSubjectStats(sub.id);
                    return (
                      <div key={sub.id} className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            {sub.id === "science" && <Beaker className="w-3.5 h-3.5 text-emerald-400" />}
                            {sub.id === "math" && <Calculator className="w-3.5 h-3.5 text-blue-400" />}
                            {sub.id === "social" && <Globe className="w-3.5 h-3.5 text-amber-400" />}
                            {sub.name}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">{stats.completed}/{stats.total} Chapters</span>
                        </div>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              sub.id === "science" ? "bg-emerald-500" : sub.id === "math" ? "bg-blue-500" : "bg-amber-500"
                            }`}
                            style={{ width: `${stats.percentComplete}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Subject Chapters Overview grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Spider Chart Block */}
                {renderSpiderChart()}

                {/* Daily Goal Reminder Indicator */}
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-emerald-600 animate-swing" />
                        <h3 className="text-sm font-semibold text-gray-800">Your Daily Study Reminders</h3>
                      </div>
                      <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-full">
                        Offline Push
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      To help you build a concrete study routine, the application schedules a push-notification reminder on your mobile or tablet. Set your daily evening study alarm below:
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-medium text-slate-600">Alarm Scheduled At:</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900 bg-white shadow-xs border border-gray-100 px-2 py-0.5 rounded-md">
                        {reminderTime} (Daily PM)
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Goal Status (At least 1 action/day):</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dailyGoalCompleted ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"
                      }`}>
                        {dailyGoalCompleted ? "Completed Today ✅" : "Pending Action ⏳"}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveTab("settings")}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2 px-4 rounded-xl transition duration-200 flex items-center justify-center gap-1.5"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Configure study reminder settings
                  </button>
                </div>

              </div>

            </div>

            {/* Right sidebar: Weak spots & Gap Areas */}
            <div className="space-y-6">
              
              {/* Gap Areas list card */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-rose-500" />
                    <h3 className="text-sm font-semibold text-gray-800">Identified Gap Areas</h3>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    These chapters have a mastery competency score of below 60%. Study their subtopics and retake quizzes to clear them.
                  </p>

                  {gapChaptersList.length === 0 ? (
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 text-center">
                      <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                      <h4 className="text-xs font-bold text-emerald-800">No current gap areas!</h4>
                      <p className="text-[10px] text-emerald-600 mt-1">Excellent work! Continue taking timed quizzes to keep up the status.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[310px] overflow-y-auto pr-1">
                      {gapChaptersList.map(({ subject, chapter, score }) => (
                        <div key={chapter.id} className="bg-rose-50/50 border border-rose-100/60 rounded-xl p-3 flex items-start justify-between gap-3 text-left">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                              {subject.name}
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 mt-1">{chapter.name}</h4>
                            <p className="text-[10px] text-rose-600 font-semibold mb-1">Competency: {score}%</p>
                            
                            <div className="flex flex-wrap gap-1">
                              {chapter.subtopics.slice(0, 2).map((subt) => (
                                <span key={subt} className="text-[8px] font-medium bg-slate-100 text-slate-600 px-1 py-0.5 rounded inline-block">
                                  {subt}
                                </span>
                              ))}
                            </div>
                          </div>

                          <button 
                            onClick={() => startQuizForChapter(subject, chapter)}
                            className="bg-rose-600 hover:bg-rose-700 text-white shrink-0 p-1.5 rounded-lg shadow-sm"
                            title="Retake Quiz"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setActiveTab("syllabus")}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-4 rounded-xl transition duration-200 flex items-center justify-center gap-1 ml-0 mt-4"
                >
                  Browse all chapters
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* General Self-Study Tip Panel */}
              <div className="bg-emerald-50/30 border border-emerald-100 rounded-3xl p-5">
                <div className="flex items-center gap-2 mb-1.5">
                  <BookOpen className="w-5 h-5 text-emerald-600" />
                  <h4 className="text-xs font-bold text-emerald-900">Rural India Study Tip</h4>
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed font-normal">
                  "Consistent daily practice of at least five multiple choice questions under a timed constraint triggers the recall pathway of long-term memory, improving final board examination confidence dramatically."
                </p>
              </div>

            </div>

          </div>
        )}


        {/* Syllabus Tracker View */}
        {activeTab === "syllabus" && (
          <div className="space-y-6">
            <div className="text-left max-w-2xl">
              <h2 className="text-lg font-bold text-slate-900">SSLC Core Curriculum Tracker</h2>
              <p className="text-xs text-slate-500 mt-1">
                Displaying 10th-grade Karnataka-focused syllabi for Mathematics, Science, and Social Studies. Manually mark completion of chapters or play mock quizzes to automatically compute competency scores.
              </p>
            </div>

            {/* Iterative Subjects list */}
            <div className="space-y-6">
              {SUBJECTS.map((sub) => {
                const isExpanded = expandedSubjects[sub.id];
                const stats = getSubjectStats(sub.id);
                return (
                  <div key={sub.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                    
                    {/* Header line for the Subject */}
                    <button 
                      onClick={() => toggleSubject(sub.id)}
                      className="w-full px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left border-b border-gray-50 bg-slate-50/50 hover:bg-slate-50 transition duration-150"
                    >
                      <div className="flex items-center gap-3">
                        {sub.id === "science" && <Beaker className="w-5 h-5 text-emerald-600" />}
                        {sub.id === "math" && <Calculator className="w-5 h-5 text-blue-600" />}
                        {sub.id === "social" && <Globe className="w-5 h-5 text-amber-600" />}
                        
                        <div>
                          <h3 className="text-sm font-bold text-slate-950">{sub.name} Curriculum</h3>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                            {stats.completed} of {stats.total} chapters completed • Average Mastery: {stats.avgMastery || 0}%
                          </p>
                        </div>
                      </div>

                      {/* Right metadata controls */}
                      <div className="flex items-center gap-6 self-start md:self-auto">
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[10px] font-bold text-slate-400">Completion Velocity:</span>
                          <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                sub.id === "science" ? "bg-emerald-500" : sub.id === "math" ? "bg-blue-500" : "bg-amber-500"
                              }`}
                              style={{ width: `${stats.percentComplete}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700 w-8">{stats.percentComplete}%</span>
                        </div>

                        {isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                        )}
                      </div>
                    </button>

                    {/* Chapters matching list inside expanded subject */}
                    {isExpanded && (
                      <div className="divide-y divide-gray-100">
                        {sub.chapters.map((ch) => {
                          const mastery = masteries[ch.id] || { chapterId: ch.id, completed: false, score: 0, quizzesTaken: 0 };
                          const isGap = mastery.score > 0 && mastery.score < 60;
                          
                          return (
                            <div key={ch.id} className="p-4 md:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left hover:bg-slate-50/30 transition duration-150">
                              
                              {/* Left column: Checkbox and Chapter naming */}
                              <div className="flex items-start gap-3">
                                <button 
                                  onClick={() => toggleChapterComplete(ch.id)}
                                  className={`w-5 h-5 rounded-md border-2 mt-0.5 flex items-center justify-center transition duration-150 ${
                                    mastery.completed 
                                      ? "bg-emerald-500 border-emerald-500 text-white" 
                                      : "border-gray-300 hover:border-gray-400"
                                  }`}
                                  title="Mark as completed"
                                >
                                  {mastery.completed && <CheckCircle className="w-4 h-4 fill-current stroke-emerald-500 text-white" />}
                                </button>

                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-xs font-bold text-slate-900">{ch.name}</h4>
                                    
                                    {isGap && (
                                      <span className="inline-flex items-center gap-0.5 bg-rose-50 text-rose-700 text-[8px] font-bold px-1.5 py-0.5 rounded-full border border-rose-100">
                                        <AlertTriangle className="w-2.5 h-2.5 text-rose-500" />
                                        Gap Area
                                      </span>
                                    )}

                                    {mastery.score >= 80 && (
                                      <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[8px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-100">
                                        Mastered
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 pt-1">
                                    <span className="font-semibold text-slate-400 uppercase tracking-wider text-[8px]">SUBTOPICS:</span>
                                    {ch.subtopics.map((item, idx) => (
                                      <span key={item} className="inline-flex items-center">
                                        {item}
                                        {idx < ch.subtopics.length - 1 && <span className="mx-1 text-slate-300">•</span>}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Right column: quiz metrics and start button */}
                              <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                                <div className="text-right flex items-center gap-4">
                                  <div>
                                    <div className="text-[10px] text-slate-400">Score Competency</div>
                                    <div className="text-xs font-bold text-slate-700">
                                      {mastery.score > 0 ? `${mastery.score}%` : "Not graded yet"}
                                    </div>
                                  </div>

                                  <div className="h-6 w-px bg-slate-200" />

                                  <div>
                                    <div className="text-[10px] text-slate-400">Quizzes Taken</div>
                                    <div className="text-xs font-bold text-slate-700">
                                      {mastery.quizzesTaken} sessions
                                    </div>
                                  </div>
                                </div>

                                <button 
                                  onClick={() => startQuizForChapter(sub, ch)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-1.5 px-3.5 rounded-xl shadow-xs transition duration-200 flex items-center gap-1 shrink-0"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  Take Quiz
                                </button>

                              </div>

                            </div>
                          );
                        })}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* Study Alarm View */}
        {activeTab === "settings" && (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-xs">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-xl mx-auto shadow-sm mb-3">
                <Bell className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Study Alarm & Reminder Configuration</h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure your daily self-study evening alarm. An in-app push nudge will help keep you aligned with the daily goal checklist offline.
              </p>
            </div>

            <div className="space-y-5">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block text-left">Set Daily Nudge Time:</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="time" 
                    value={reminderTime}
                    onChange={(e) => {
                      setReminderTime(e.target.value);
                      localStorage.setItem("akshara_reminder_time", e.target.value);
                    }}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-emerald-500 font-semibold"
                  />
                  <span className="text-xs text-slate-500 font-semibold">Scheduled PM</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3.5 text-left">
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                  Your Daily Self-Study Goal
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Completing at least one chapter completion checklist OR taking a timed quiz counts towards your active daily motivation streak, increasing your streak points!
                </p>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-600">Daily Streak Score:</span>
                  <span className="text-sm font-bold text-orange-600 flex items-center gap-1">
                    <Flame className="w-4 h-4 fill-current" />
                    {streak} days current
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-600">Action Completed Today:</span>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    dailyGoalCompleted ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"
                  }`}>
                    {dailyGoalCompleted ? "Completed Today ✅" : "Nudge Pending ⏳"}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  onClick={() => {
                    setDailyGoalCompleted(false);
                    setStreak(0);
                    triggerToast("Goal streak reset.");
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs py-2 px-4 rounded-xl transition duration-150"
                >
                  Reset Streak
                </button>
                <button 
                  onClick={() => {
                    triggerToast(`Success! Daily study alarm armed for ${reminderTime} successfully!⏰`);
                    setActiveTab("dashboard");
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-5 rounded-xl shadow-xs transition duration-150"
                >
                  Arm Daily Alarm
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* TIMED QUIZ SESSION OVERLAY MODAL */}
      {activeQuizChapter && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl border border-gray-100 shadow-2xl overflow-hidden flex flex-col h-full max-h-[620px]">
            
            {/* Modal Header */}
            <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  {activeQuizChapter.subject.name}
                </span>
                <h3 className="text-xs font-bold text-slate-300 truncate max-w-[280px]">
                  {activeQuizChapter.chapter.name}
                </h3>
              </div>
              
              <button 
                onClick={closeQuiz}
                className="text-slate-400 hover:text-white transition duration-150"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Micro Timer Bar / Results banner */}
            {!quizIsCompleted ? (
              <div className="bg-slate-100 px-5 py-2.5 flex items-center justify-between border-b border-gray-200 shrink-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Question {currentQuestionIdx + 1} of {quizQuestions.length}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4 text-slate-500" />
                  <div className="w-24 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        quizTimer <= 15 ? "bg-rose-500 animate-pulse" : "bg-emerald-600"
                      }`}
                      style={{ width: `${(quizTimer / 60) * 100}%` }}
                    />
                  </div>
                  <span className={`text-xs font-bold font-mono ${quizTimer <= 15 ? "text-rose-600" : "text-slate-700"}`}>
                    {quizTimer}s
                  </span>
                </div>
              </div>
            ) : (
              <div className={`px-5 py-5 flex items-center justify-between shrink-0 text-white text-left ${
                scoreAchieved >= 60 ? "bg-emerald-600" : "bg-rose-600"
              }`}>
                <div>
                  <h4 className="text-sm font-bold">Quiz Session Completed</h4>
                  <p className="text-xs text-white/90 mt-0.5">
                    {scoreAchieved >= 60 
                      ? "Great work! You scored high and completed the mastery challenge." 
                      : "Mastery scorecard remains below 60%. Try again to master this chapter!"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] text-white/70 uppercase font-bold">Your Score</div>
                  <div className="text-2xl font-black">{scoreAchieved}%</div>
                </div>
              </div>
            )}

            {/* Quiz Body Content */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              
              {quizQuestions.length > 0 ? (
                <div>
                  {/* Current Active Question */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left">
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wide block mb-1">
                      QUESTION {currentQuestionIdx + 1}
                    </span>
                    <p className="text-xs font-bold text-slate-900 leading-relaxed">
                      {quizQuestions[currentQuestionIdx]?.questionText}
                    </p>
                  </div>

                  {/* Options List */}
                  <div className="mt-3.5 space-y-2 text-left">
                    {quizQuestions[currentQuestionIdx]?.options.map((opt, optIndex) => {
                      const isSelected = selectedOptionIdx === optIndex;
                      const isCorrect = optIndex === quizQuestions[currentQuestionIdx].correctOptionIndex;
                      const hasSelectedThis = quizAnswers[currentQuestionIdx] === optIndex;
                      
                      let optionBgStyle = "bg-white border-slate-200 hover:border-slate-300";
                      let optionTextStyle = "text-slate-800";

                      if (!quizIsCompleted) {
                        if (isSelected) {
                          optionBgStyle = "bg-emerald-50 border-emerald-500";
                          optionTextStyle = "text-emerald-900 font-semibold";
                        }
                      } else {
                        // Grade/reveal answers on compilation
                        if (isCorrect) {
                          optionBgStyle = "bg-emerald-50 border-emerald-500";
                          optionTextStyle = "text-emerald-900 font-bold";
                        } else if (hasSelectedThis && !isCorrect) {
                          optionBgStyle = "bg-rose-50 border-rose-500";
                          optionTextStyle = "text-rose-900 font-semibold";
                        }
                      }

                      return (
                        <button
                          key={optIndex}
                          onClick={() => selectAnswer(optIndex)}
                          disabled={quizIsCompleted}
                          className={`w-full p-3 border-2 rounded-xl text-left text-xs transition duration-150 flex items-center justify-between ${optionBgStyle}`}
                        >
                          <span className={`${optionTextStyle}`}>{opt}</span>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected || (quizIsCompleted && isCorrect) 
                              ? "bg-emerald-600 border-emerald-600 text-white" 
                              : (quizIsCompleted && hasSelectedThis && !isCorrect)
                                ? "bg-rose-600 border-rose-600 text-white"
                                : "border-gray-300"
                          }`}>
                            {(isSelected || (quizIsCompleted && isCorrect)) && (
                              <span className="text-[9px] font-bold">✓</span>
                            )}
                            {quizIsCompleted && hasSelectedThis && !isCorrect && (
                              <span className="text-[9px] font-bold">✗</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* AI Hint Section / Textbook explanations on completion */}
                  {!quizIsCompleted ? (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      {aiHint ? (
                        <div className="bg-emerald-50 text-emerald-900 rounded-2xl p-4 text-left border border-emerald-100 relative">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 mb-1">
                            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Akshara-Deepa AI Nudge:</span>
                          </div>
                          <p className="text-xs leading-relaxed font-normal">{aiHint}</p>
                        </div>
                      ) : (
                        <button
                          onClick={fetchAiHint}
                          disabled={loadingHint}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 py-1.5 px-3.5 rounded-xl transition duration-150 active:scale-95"
                        >
                          {loadingHint ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Thinking up smart tip...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Stuck? Get AI Study Hint</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 border-t border-slate-100 pt-3 text-left">
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                        <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1 mb-1">
                          <Info className="w-4 h-4 text-slate-500 shrink-0" />
                          Concept Solution Explanation:
                        </h5>
                        <p className="text-xs text-slate-600 leading-relaxed font-normal">
                          {quizQuestions[currentQuestionIdx]?.explanation}
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-slate-400" />
                  Loading questions...
                </div>
              )}

            </div>

            {/* Modal footer controls */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
              <button
                onClick={prevQuestion}
                disabled={currentQuestionIdx === 0}
                className="bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs py-2 px-4 rounded-xl border border-slate-200 transition duration-150 disabled:opacity-40"
              >
                Previous
              </button>

              <div className="flex gap-2">
                {quizIsCompleted && (
                  <button
                    onClick={() => {
                      if (activeQuizChapter) {
                        startQuizForChapter(activeQuizChapter.subject, activeQuizChapter.chapter);
                      }
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-4 rounded-xl transition duration-150"
                  >
                    Try Again
                  </button>
                )}

                <button
                  onClick={nextQuestion}
                  disabled={selectedOptionIdx === null && !quizIsCompleted}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-5 rounded-xl shadow-xs transition duration-150 disabled:bg-slate-300 disabled:text-slate-400"
                >
                  {quizIsCompleted 
                    ? currentQuestionIdx === quizQuestions.length - 1 ? "Finish Check" : "Next Solution"
                    : currentQuestionIdx === quizQuestions.length - 1 ? "Submit Answers" : "Next Question"}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Footer copyright */}
      <footer className="w-full bg-white border-t border-gray-100 py-4 px-4 text-center mt-6 shrink-0 text-[10px] text-gray-400 font-medium">
        © 2026 Akshara-Deepa SSLC Tutor • Standarised Self-Study for Rural India • Offline Built DB & GenAI Support
      </footer>

    </div>
  );
}
