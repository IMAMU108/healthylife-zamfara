import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Flame,
  Trophy,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  Lightbulb,
  Info,
  RotateCcw,
  ArrowRight,
  Layers
} from 'lucide-react';
import {
  BrainChallenge,
  BrainChallengeCategory,
  BrainKnowledgeCard,
  FALLBACK_BRAIN_CHALLENGES,
  FALLBACK_BRAIN_KNOWLEDGE_CARDS,
  fetchBrainChallenges,
  fetchBrainKnowledgeCards,
  upsertUserBrainProgress,
  UserBrainProgress
} from '../lib/supabase';
import { Language } from '../lib/translations';

interface TunaniViewProps {
  language: Language;
}

type CategoryFilter = 'all' | BrainChallengeCategory;

const PLAYER_TOKEN_KEY = 'hlz_tunani_player_token';
const PROGRESS_STORAGE_KEY = 'hlz_tunani_brain_progress';

function getOrCreatePlayerToken(): string {
  try {
    const existing = localStorage.getItem(PLAYER_TOKEN_KEY);
    if (existing) return existing;
    const generated = `tunani-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(PLAYER_TOKEN_KEY, generated);
    return generated;
  } catch {
    return `tunani-${Date.now().toString(36)}`;
  }
}

function loadStoredProgress(playerToken: string): UserBrainProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        player_token: parsed.player_token || playerToken,
        points: Number(parsed.points) || 0,
        streak: Number(parsed.streak) || 0,
        completed_challenge_ids: Array.isArray(parsed.completed_challenge_ids)
          ? parsed.completed_challenge_ids.map((id: unknown) => String(id))
          : [],
        updated_at: parsed.updated_at || new Date().toISOString()
      };
    }
  } catch {
    // Ignore parse errors
  }

  return {
    player_token: playerToken,
    points: 0,
    streak: 0,
    completed_challenge_ids: [],
    updated_at: new Date().toISOString()
  };
}

export const TunaniView: React.FC<TunaniViewProps> = ({ language }) => {
  const [challenges, setChallenges] = useState<BrainChallenge[]>(FALLBACK_BRAIN_CHALLENGES);
  const [knowledgeCards, setKnowledgeCards] = useState<BrainKnowledgeCard[]>(FALLBACK_BRAIN_KNOWLEDGE_CARDS);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [usingFallbackData, setUsingFallbackData] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [activeChallengeIdx, setActiveChallengeIdx] = useState(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);

  const [playerToken] = useState<string>(() => getOrCreatePlayerToken());
  const [progress, setProgress] = useState<UserBrainProgress>(() => loadStoredProgress(getOrCreatePlayerToken()));

  useEffect(() => {
    let isMounted = true;
    async function loadTunaniData() {
      setIsLoadingData(true);
      const [challengeRes, cardRes] = await Promise.all([
        fetchBrainChallenges(),
        fetchBrainKnowledgeCards()
      ]);
      if (!isMounted) return;
      setChallenges(challengeRes.challenges);
      setKnowledgeCards(cardRes.cards);
      setUsingFallbackData(challengeRes.fromFallback || cardRes.fromFallback);
      setIsLoadingData(false);
    }
    loadTunaniData();
    return () => {
      isMounted = false;
    };
  }, []);

  const categories: { id: CategoryFilter; labelEn: string; labelHa: string }[] = [
    { id: 'all', labelEn: 'All', labelHa: 'Duka' },
    { id: 'riddles', labelEn: 'Riddles / Kacici-kacici', labelHa: 'Kacici-kacici' },
    { id: 'pattern', labelEn: 'Pattern', labelHa: 'Tsari' },
    { id: 'memory', labelEn: 'Memory', labelHa: 'Kwakwalwa' },
    { id: 'word', labelEn: 'Word', labelHa: 'Kalmomi' }
  ];

  const filteredChallenges = useMemo(() => {
    if (selectedCategory === 'all') return challenges;
    return challenges.filter((c) => c.category === selectedCategory);
  }, [challenges, selectedCategory]);

  useEffect(() => {
    setActiveChallengeIdx(0);
    setSelectedOptionIdx(null);
  }, [selectedCategory]);

  const currentChallenge = filteredChallenges[activeChallengeIdx] || filteredChallenges[0] || null;

  const persistProgress = (nextProgress: UserBrainProgress) => {
    setProgress(nextProgress);
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(nextProgress));
    } catch {
      // Ignore storage quota errors
    }
    void upsertUserBrainProgress(nextProgress);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!currentChallenge || selectedOptionIdx !== null) return;
    setSelectedOptionIdx(optionIdx);

    const challengeKey = String(currentChallenge.id);
    const isCorrect = optionIdx === currentChallenge.correct_index;
    const alreadyCompleted = progress.completed_challenge_ids.includes(challengeKey);

    if (isCorrect) {
      const nextCompleted = alreadyCompleted
        ? progress.completed_challenge_ids
        : [...progress.completed_challenge_ids, challengeKey];
      const earnedPoints = alreadyCompleted ? 0 : currentChallenge.points;
      persistProgress({
        player_token: playerToken,
        points: progress.points + earnedPoints,
        streak: progress.streak + 1,
        completed_challenge_ids: nextCompleted,
        updated_at: new Date().toISOString()
      });
    } else {
      persistProgress({
        player_token: playerToken,
        points: progress.points,
        streak: 0,
        completed_challenge_ids: progress.completed_challenge_ids,
        updated_at: new Date().toISOString()
      });
    }
  };

  const handleNextChallenge = () => {
    if (filteredChallenges.length === 0) return;
    setSelectedOptionIdx(null);
    setActiveChallengeIdx((prev) => (prev + 1) % filteredChallenges.length);
  };

  const handleRetryChallenge = () => {
    setSelectedOptionIdx(null);
  };

  const dailyTips = useMemo(() => {
    const tipped = knowledgeCards.filter((card) => card.is_daily_tip || card.tip_en || card.tip_ha);
    return tipped.length > 0 ? tipped : knowledgeCards.slice(0, 2);
  }, [knowledgeCards]);

  const categoryBadgeLabel = (cat: BrainChallengeCategory) => {
    switch (cat) {
      case 'riddles':
        return language === 'en' ? 'Riddles / Kacici-kacici' : 'Kacici-kacici';
      case 'pattern':
        return language === 'en' ? 'Pattern' : 'Tsari';
      case 'memory':
        return language === 'en' ? 'Memory' : 'Kwakwalwa';
      case 'word':
        return language === 'en' ? 'Word' : 'Kalmomi';
    }
  };

  return (
    <div id="view-tunani" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-300">
      {/* 1. Wellness Disclaimer Banner */}
      <div
        id="tunani-disclaimer-banner"
        className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-amber-950 dark:text-amber-200 shadow-xs"
      >
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1 text-left">
          <p className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
            {language === 'en' ? 'Cognitive Wellness Notice' : 'Sanarwar Lafiyar Tunani'}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed font-medium">
            {language === 'en'
              ? 'TUNANI (BrainPlay & Wellness) is designed strictly for cognitive engagement and wellness education only. It is not intended for medical diagnosis or clinical assessment.'
              : 'An tsara TUNANI (Wasannin Kwakwalwa da Lafiya) don motsa kwakwalwa da ilimin kiwon lafiya kawai. Ba a yi shi don binciken cututtuka ko tantancewa ta likita ba.'}
          </p>
        </div>
      </div>

      {/* 2. Header + Points & Streak Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-teal-500/20 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3 text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[11px] font-black uppercase tracking-widest">
              <Brain className="w-3.5 h-3.5 text-teal-400" />
              <span>{language === 'en' ? 'TUNANI • BrainPlay & Wellness' : 'TUNANI • Motsa Kwakwalwa'}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white">
              {language === 'en' ? 'Train Focus, Memory & Reasoning' : 'Kara Kaifin Tunani da Kwakwalwa'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              {language === 'en'
                ? 'Explore bilingual Hausa & English riddles, pattern puzzles, memory exercises, and daily brain-health insights tailored for Zamfara communities.'
                : 'Yi wasannin kacici-kacici, tsarin lissafi, gwajin tuna bayanai, da karanta shawarwarin kula da lafiyar kwakwalwa cikin Hausa da Turanci.'}
            </p>
          </div>
          {usingFallbackData && (
            <p className="text-[11px] text-teal-300/90 font-semibold text-left">
              {language === 'en'
                ? 'Playing with built-in Zamfara sample challenges while offline or syncing.'
                : 'Ana amfani da samfurin tambayoyin cikin manhaja.'}
            </p>
          )}
        </div>

        {/* Points & Streak Tracker Card */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {language === 'en' ? 'Your BrainPlay Progress' : 'Ci Gaban Wasanka'}
            </h3>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono">
              {playerToken.slice(0, 14)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/50 text-center space-y-1">
              <Trophy className="w-5 h-5 text-teal-600 dark:text-teal-400 mx-auto" />
              <div className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-display">
                {progress.points}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                {language === 'en' ? 'Points' : 'Maki'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 text-center space-y-1">
              <Flame className="w-5 h-5 text-amber-600 dark:text-amber-400 mx-auto" />
              <div className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-display">
                {progress.streak}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {language === 'en' ? 'Streak' : 'Jeri'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-center space-y-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-display">
                {progress.completed_challenge_ids.length}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {language === 'en' ? 'Solved' : 'An Gama'}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-left leading-relaxed">
            {language === 'en'
              ? 'Solve each challenge for the first time to earn points and grow your streak.'
              : 'Amsa kowace tambaya daidai don samun maki da kara jerin nasara.'}
          </p>
        </div>
      </div>

      {/* 3. Playable Brain Challenges */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-left space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-display flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>{language === 'en' ? 'Playable Brain Challenges' : 'Tambayoyin Motsa Kwakwalwa'}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {language === 'en'
                ? 'Choose a category and test your reasoning with instant bilingual feedback.'
                : 'Zabi rukuni ka gwada kaifin basira tare da samun amsa nan take.'}
            </p>
          </div>

          {/* Category Switcher */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`tunani-cat-${cat.id}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-400'
                  }`}
                >
                  {language === 'en' ? cat.labelEn : cat.labelHa}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Challenge Card */}
        {isLoadingData ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 animate-pulse space-y-4">
            <div className="h-5 w-32 bg-slate-200 dark:bg-slate-800 rounded-full" />
            <div className="h-7 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
              <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            </div>
          </div>
        ) : currentChallenge ? (
          <motion.div
            key={`${currentChallenge.id}-${activeChallengeIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
          >
            {/* Challenge Meta Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-[11px] font-black uppercase tracking-wider">
                  <Layers className="w-3 h-3" />
                  <span>{categoryBadgeLabel(currentChallenge.category)}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                  +{currentChallenge.points} {language === 'en' ? 'pts' : 'maki'}
                </span>
                {progress.completed_challenge_ids.includes(String(currentChallenge.id)) && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{language === 'en' ? 'Completed' : 'An Kammala'}</span>
                  </span>
                )}
              </div>

              <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                {language === 'en'
                  ? `Challenge ${activeChallengeIdx + 1} of ${filteredChallenges.length}`
                  : `Tambaya ${activeChallengeIdx + 1} cikin ${filteredChallenges.length}`}
              </span>
            </div>

            {/* Question */}
            <div className="space-y-2 text-left">
              {(currentChallenge.title_en || currentChallenge.title_ha) && (
                <p className="text-xs font-black uppercase tracking-widest text-teal-600 dark:text-teal-400">
                  {language === 'en' ? currentChallenge.title_en : currentChallenge.title_ha}
                </p>
              )}
              <h4 className="text-lg sm:text-xl font-extrabold text-slate-950 dark:text-white leading-snug">
                {language === 'en' ? currentChallenge.question_en : currentChallenge.question_ha}
              </h4>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(language === 'en' ? currentChallenge.options_en : currentChallenge.options_ha).map((optionText, idx) => {
                const isSelected = selectedOptionIdx === idx;
                const isCorrectOption = idx === currentChallenge.correct_index;
                const hasAnswered = selectedOptionIdx !== null;

                let btnClass =
                  'bg-slate-50 dark:bg-slate-800/60 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100';

                if (hasAnswered) {
                  if (isCorrectOption) {
                    btnClass =
                      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500/30';
                  } else if (isSelected) {
                    btnClass =
                      'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200 ring-1 ring-rose-500/30';
                  } else {
                    btnClass =
                      'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200/70 dark:border-slate-800 text-slate-400 dark:text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between gap-3 ${btnClass} ${
                      hasAnswered ? 'cursor-default' : 'cursor-pointer hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-black flex-shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm font-bold">{optionText}</span>
                    </div>

                    {hasAnswered && isCorrectOption && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    )}
                    {hasAnswered && isSelected && !isCorrectOption && (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback & Explanation */}
            {selectedOptionIdx !== null && (
              <div
                className={`rounded-2xl p-5 border text-left space-y-3 ${
                  selectedOptionIdx === currentChallenge.correct_index
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-100'
                    : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60 text-rose-950 dark:text-rose-100'
                }`}
              >
                <div className="flex items-center gap-2 font-black text-sm">
                  {selectedOptionIdx === currentChallenge.correct_index ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span>{language === 'en' ? 'Correct Answer!' : 'Amsa Daidai Ce!'}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      <span>{language === 'en' ? 'Not Quite — Keep Learning!' : 'Ba Daidai Ba — A Sake Gwadawa!'}</span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-sm leading-relaxed font-medium">
                  {language === 'en' ? currentChallenge.explanation_en : currentChallenge.explanation_ha}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleRetryChallenge}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Try Again' : 'Sake Gwadawa'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextChallenge}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{language === 'en' ? 'Next Challenge' : 'Tambaya Ta Gaba'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center text-sm text-slate-500">
            {language === 'en'
              ? 'No challenges available in this category yet.'
              : 'Babu tambayoyi a wannan rukuni tukuna.'}
          </div>
        )}
      </section>

      {/* 4. Brain Knowledge Corner */}
      <section className="space-y-6">
        <div className="text-left space-y-1">
          <h3 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-display flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span>{language === 'en' ? 'Brain Knowledge Corner' : 'Dakin Ilimin Kwakwalwa'}</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {language === 'en'
              ? 'Bilingual brain-health cards and practical daily tips for lifelong mental vitality.'
              : 'Katunan ilimin lafiyar kwakwalwa da shawarwarin yau da kullum cikin Turanci da Hausa.'}
          </p>
        </div>

        {/* Daily Brain-Health Tips Strip */}
        {dailyTips.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyTips.map((tipCard) => (
              <div
                key={`tip-${tipCard.id}`}
                className="bg-teal-50/80 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-900/50 rounded-2xl p-4 flex items-start gap-3 text-left"
              >
                <div className="p-2 rounded-xl bg-teal-600 text-white flex-shrink-0">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-teal-700 dark:text-teal-300">
                    {language === 'en' ? 'Daily Brain-Health Tip' : 'Shawarar Kwakwalwa Ta Yau'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                    {language === 'en'
                      ? tipCard.tip_en || tipCard.summary_en
                      : tipCard.tip_ha || tipCard.summary_ha}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Knowledge Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {knowledgeCards.map((card) => (
            <div
              key={card.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 text-left"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-700 dark:text-teal-300 text-[10px] font-black uppercase tracking-wider">
                    {card.category || (language === 'en' ? 'Brain Wellness' : 'Lafiyar Kwakwalwa')}
                  </span>
                  <Brain className="w-4 h-4 text-teal-500" />
                </div>
                <h4 className="text-base font-extrabold text-slate-950 dark:text-white font-display">
                  {language === 'en' ? card.title_en : card.title_ha}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {language === 'en' ? card.summary_en : card.summary_ha}
                </p>
              </div>

              {(card.tip_en || card.tip_ha) && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                  {language === 'en' ? card.tip_en : card.tip_ha}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TunaniView;
