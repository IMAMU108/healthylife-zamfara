import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  HeartHandshake,
  Smile,
  Coffee,
  Moon,
  LifeBuoy,
  CheckCircle2,
  Circle,
  Plus,
  Copy,
  Check,
  BookOpen,
  MessageCircle,
  Bell,
  LogOut,
  KeyRound,
  UserPlus,
  Sparkles,
  Clock,
  ShieldCheck,
  Info
} from 'lucide-react';
import {
  addFamilyReminder,
  CheckinMood,
  CircleMember,
  createFamilyCircle,
  DailyCheckin,
  FALLBACK_HAUSA_STORIES,
  FamilyCircle,
  FamilyReminder,
  fetchCircleDashboardData,
  fetchHausaStories,
  HausaStory,
  joinFamilyCircle,
  postDailyCheckin,
  toggleFamilyReminderDone
} from '../lib/supabase';
import { Language } from '../lib/translations';

interface ZumunciViewProps {
  language: Language;
}

const STORAGE_CIRCLE_ID_KEY = 'hlz_zumunci_circle_id';
const STORAGE_MEMBER_NAME_KEY = 'hlz_zumunci_member_name';
const STORAGE_CIRCLE_META_KEY = 'hlz_zumunci_circle_meta';

const MOOD_OPTIONS: { id: CheckinMood; labelEn: string; labelHa: string; icon: React.ReactNode; badgeClass: string }[] = [
  {
    id: 'Feeling Great',
    labelEn: 'Feeling Great',
    labelHa: 'Lafiya Lau',
    icon: <Smile className="w-4 h-4" />,
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
  },
  {
    id: 'Calm',
    labelEn: 'Calm',
    labelHa: 'Kwanciyar Hankali',
    icon: <Coffee className="w-4 h-4" />,
    badgeClass: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
  },
  {
    id: 'Tired',
    labelEn: 'Tired',
    labelHa: 'Gajiya',
    icon: <Moon className="w-4 h-4" />,
    badgeClass: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
  },
  {
    id: 'Need Support',
    labelEn: 'Need Support',
    labelHa: 'Ana Bukatar Tallafi',
    icon: <LifeBuoy className="w-4 h-4" />,
    badgeClass: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
  }
];

const HEALTHY_AGEING_TIPS = [
  {
    titleEn: 'Respectful Medication Routine',
    titleHa: 'Tsarin Shan Magani Cikin Kulawa',
    bodyEn: 'Pair daily blood pressure or diabetes medicines for elders with consistent prayer or meal times (e.g., after Fajr or breakfast) and keep clean water close by.',
    bodyHa: 'A daidaita lokacin shan maganin hawan jini ko ciwon suga ga dattawa da lokutan sallah ko cin abinci tare da ruwa mai tsafta.'
  },
  {
    titleEn: 'Gentle Joint Movement & Sunlight',
    titleHa: 'Motsa Jiki a Hankali da Hasken Rana',
    bodyEn: 'Encourage 10–15 minutes of morning courtyard walking and gentle stretching before mid-day heat to support mobility, bone strength, and mood.',
    bodyHa: 'A karfafa tafiyar minti 10–15 a tsakar gida da safe kafin zafin rana don karfafa gabobi da kashi.'
  },
  {
    titleEn: 'Nutrient-Dense Northern Meals',
    titleHa: 'Abincin Gida Mai Gina Jiki ga Dattawa',
    bodyEn: 'Soft millet porridge (Kunun Gero), beans (Wake), fish, and Moringa leaves (Zogale) provide easy-to-digest protein, calcium, and iron for older adults.',
    bodyHa: 'Kunun gero, wake, kifi, da ganyen zogale suna ba dattawa sinadaran gina jiki masu saukin narkewa.'
  }
];

export const ZumunciView: React.FC<ZumunciViewProps> = ({ language }) => {
  const [circleId, setCircleId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_CIRCLE_ID_KEY) || '';
    } catch {
      return '';
    }
  });
  const [memberName, setMemberName] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_MEMBER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });

  const [activeCircle, setActiveCircle] = useState<FamilyCircle | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CIRCLE_META_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [members, setMembers] = useState<CircleMember[]>([]);
  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);
  const [reminders, setReminders] = useState<FamilyReminder[]>([]);
  const [stories, setStories] = useState<HausaStory[]>(FALLBACK_HAUSA_STORIES);

  const [accessMode, setAccessMode] = useState<'join' | 'create'>('join');
  const [formMemberName, setFormMemberName] = useState('');
  const [formInviteCode, setFormInviteCode] = useState('');
  const [formCircleName, setFormCircleName] = useState('');
  const [accessError, setAccessError] = useState('');
  const [isSubmittingAccess, setIsSubmittingAccess] = useState(false);

  const [selectedMood, setSelectedMood] = useState<CheckinMood>('Feeling Great');
  const [checkinNote, setCheckinNote] = useState('');
  const [isPostingCheckin, setIsPostingCheckin] = useState(false);

  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderCategory, setReminderCategory] = useState<'medication' | 'check-in' | 'care'>('medication');
  const [reminderDueTime, setReminderDueTime] = useState('');
  const [isAddingReminder, setIsAddingReminder] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchHausaStories().then((res) => {
      if (!mounted) return;
      setStories(res.stories);
      if (res.fromFallback) setUsingFallback(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!circleId) return;
    let mounted = true;
    fetchCircleDashboardData(circleId).then((res) => {
      if (!mounted) return;
      if (res.circle) {
        setActiveCircle(res.circle);
        try {
          localStorage.setItem(STORAGE_CIRCLE_META_KEY, JSON.stringify(res.circle));
        } catch {
          // Ignore
        }
      }
      setMembers(res.members);
      setCheckins(res.checkins);
      setReminders(res.reminders);
      if (res.fromFallback) setUsingFallback(true);
    });
    return () => {
      mounted = false;
    };
  }, [circleId]);

  const saveCircleSession = (circle: FamilyCircle, displayMemberName: string) => {
    setCircleId(circle.id);
    setMemberName(displayMemberName);
    setActiveCircle(circle);
    try {
      localStorage.setItem(STORAGE_CIRCLE_ID_KEY, circle.id);
      localStorage.setItem(STORAGE_MEMBER_NAME_KEY, displayMemberName);
      localStorage.setItem(STORAGE_CIRCLE_META_KEY, JSON.stringify(circle));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLeaveCircle = () => {
    setCircleId('');
    setMemberName('');
    setActiveCircle(null);
    setMembers([]);
    setCheckins([]);
    setReminders([]);
    try {
      localStorage.removeItem(STORAGE_CIRCLE_ID_KEY);
      localStorage.removeItem(STORAGE_MEMBER_NAME_KEY);
      localStorage.removeItem(STORAGE_CIRCLE_META_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCreateCircle = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccessError('');
    if (!formCircleName.trim() || !formMemberName.trim()) {
      setAccessError(
        language === 'en'
          ? 'Please enter both a family circle name and your display name.'
          : 'Da fatan za a rubuta sunan rukunin iyali da sunanka.'
      );
      return;
    }

    setIsSubmittingAccess(true);
    const res = await createFamilyCircle(formCircleName, formMemberName);
    setUsingFallback(res.fromFallback);
    saveCircleSession(res.circle, formMemberName.trim());
    setMembers(res.members);
    setFormCircleName('');
    setFormMemberName('');
    setIsSubmittingAccess(false);
  };

  const handleJoinCircle = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccessError('');
    if (!formInviteCode.trim() || !formMemberName.trim()) {
      setAccessError(
        language === 'en'
          ? 'Please enter the 6-character invite code and your display name.'
          : 'Da fatan za a rubuta lambar gayyata da sunanka.'
      );
      return;
    }

    setIsSubmittingAccess(true);
    const res = await joinFamilyCircle(formInviteCode, formMemberName);
    setIsSubmittingAccess(false);

    if (!res.circle) {
      setAccessError(
        res.error ||
          (language === 'en'
            ? 'Could not find a circle with that invite code.'
            : 'Ba a sami rukunin iyali da wannan lambar ba.')
      );
      return;
    }

    setUsingFallback(res.fromFallback);
    saveCircleSession(res.circle, formMemberName.trim());
    setMembers(res.members);
    setFormInviteCode('');
    setFormMemberName('');
  };

  const handleQuickDemoJoin = async () => {
    const demoName = formMemberName.trim() || (language === 'en' ? 'Family Guest' : 'Bako na Iyali');
    setIsSubmittingAccess(true);
    const res = await joinFamilyCircle('ZAM202', demoName);
    setIsSubmittingAccess(false);
    if (res.circle) {
      setUsingFallback(res.fromFallback);
      saveCircleSession(res.circle, demoName);
      setMembers(res.members);
    }
  };

  const handleCopyInvite = () => {
    if (!activeCircle?.invite_code) return;
    navigator.clipboard.writeText(activeCircle.invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handlePostCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circleId || !memberName) return;
    setIsPostingCheckin(true);
    const created = await postDailyCheckin(circleId, memberName, selectedMood, checkinNote);
    setCheckins((prev) => [created, ...prev]);
    setCheckinNote('');
    setIsPostingCheckin(false);
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circleId || !memberName || !reminderTitle.trim()) return;
    setIsAddingReminder(true);
    const created = await addFamilyReminder(circleId, reminderTitle, reminderCategory, reminderDueTime, memberName);
    setReminders((prev) => [created, ...prev]);
    setReminderTitle('');
    setReminderDueTime('');
    setIsAddingReminder(false);
  };

  const handleToggleReminder = async (reminder: FamilyReminder) => {
    if (!circleId) return;
    const nextDone = !reminder.is_done;
    setReminders((prev) => prev.map((r) => (r.id === reminder.id ? { ...r, is_done: nextDone } : r)));
    await toggleFamilyReminderDone(circleId, reminder.id, nextDone);
  };

  const formatMoodLabel = (mood: string) => {
    const found = MOOD_OPTIONS.find((m) => m.id === mood);
    if (!found) return mood;
    return language === 'en' ? found.labelEn : found.labelHa;
  };

  const getMoodBadgeStyle = (mood: string) => {
    const found = MOOD_OPTIONS.find((m) => m.id === mood);
    return (
      found?.badgeClass ||
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
    );
  };

  return (
    <div id="view-zumunci" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-300">
      {/* 1. Non-Clinical Wellness Notice Banner */}
      <div
        id="zumunci-disclaimer-banner"
        className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-amber-950 dark:text-amber-200 shadow-xs"
      >
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1 text-left">
          <p className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
            {language === 'en' ? 'Family Connection & Care Notice' : 'Sanarwar Zumunci da Kulawar Iyali'}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed font-medium">
            {language === 'en'
              ? 'ZUMUNCI supports family connection, cultural storytelling, and healthy ageing education only. It is not clinical care, medical diagnosis, or an emergency service.'
              : 'An tsara ZUMUNCI don karfafa zumunci, tatsuniyoyin al\'ada, da ilimin kula da lafiyar dattawa kawai. Ba ya maye gurbin kulawar asibiti ko jinyar likita ba.'}
          </p>
        </div>
      </div>

      {/* 2. Hero Header */}
      <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-teal-500/20 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 text-left max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[11px] font-black uppercase tracking-widest">
            <HeartHandshake className="w-3.5 h-3.5 text-teal-400" />
            <span>{language === 'en' ? 'ZUMUNCI • Connected Lives & Family Care' : 'ZUMUNCI • Sada Zumunci da Kulawar Iyali'}</span>
          </span>
          <h2 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white">
            {language === 'en' ? 'Family Care Circles & Daily Check-ins' : 'Kungiyoyin Kula da Iyali da Gaisuwar Yau'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {language === 'en'
              ? 'Keep loved ones connected across Zamfara with simple invite-code circles, daily wellness check-ins, shared care reminders, and Hausa storytelling for healthy ageing.'
              : 'Ku hada kan iyali da abokai a Zamfara ta hanyar lambar gayyata, gaisuwar lafiya ta yau da kullum, tunatarwar shan magani, da hikimomin Hausa.'}
          </p>
        </div>

        {activeCircle && (
          <div className="bg-slate-950/70 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 min-w-[260px]">
            <div className="flex items-center justify-between gap-3">
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest text-teal-400">
                  {language === 'en' ? 'Active Family Circle' : 'Rukunin Iyali Mai Aiki'}
                </p>
                <p className="text-sm font-extrabold text-white">{activeCircle.name}</p>
                <p className="text-[11px] text-slate-400">
                  {language === 'en' ? `Signed in as ${memberName}` : `Sunanka: ${memberName}`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLeaveCircle}
                title={language === 'en' ? 'Switch Circle' : 'Sauya Rukuni'}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-left">
                <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block">
                  {language === 'en' ? 'Invite Code' : 'Lambar Gayyata'}
                </span>
                <span className="text-sm font-black tracking-widest text-teal-300 font-mono">
                  {activeCircle.invite_code}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? (language === 'en' ? 'Copied' : 'An Kwafe') : (language === 'en' ? 'Copy' : 'Kwafe')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {usingFallback && (
        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 text-left">
          <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
          <span>
            {language === 'en'
              ? 'Demo Circle mode active locally (demo invite code: ZAM202) — syncs seamlessly when Supabase is connected.'
              : 'Ana amfani da tsarin gwaji na gida (lambar gwaji: ZAM202).'}
          </span>
        </div>
      )}

      {/* 2. Family Circle Access OR Active Circle Workspace */}
      {!circleId ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="text-left">
                <h3 className="text-lg font-black text-slate-950 dark:text-white font-display">
                  {language === 'en' ? 'Enter a Family Circle' : 'Shiga Rukunin Iyali'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'en'
                    ? 'No password needed — use a 6-character invite code or create a new circle.'
                    : 'Ba a bukatar kalmar sirri — yi amfani da lambar gayyata mai haruffa 6 ko kirkiro sabo.'}
                </p>
              </div>

              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setAccessMode('join');
                    setAccessError('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    accessMode === 'join'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {language === 'en' ? 'Join Circle' : 'Shiga'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccessMode('create');
                    setAccessError('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    accessMode === 'create'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {language === 'en' ? 'Create Circle' : 'Kirkiro Sabo'}
                </button>
              </div>
            </div>

            {accessError && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-semibold text-left">
                {accessError}
              </div>
            )}

            {accessMode === 'join' ? (
              <form onSubmit={handleJoinCircle} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {language === 'en' ? 'Your Display Name' : 'Sunanka'}
                  </label>
                  <input
                    type="text"
                    value={formMemberName}
                    onChange={(e) => setFormMemberName(e.target.value)}
                    placeholder={language === 'en' ? 'e.g., Amina Gusau' : 'misali: Amina Gusau'}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {language === 'en' ? '6-Character Invite Code' : 'Lambar Gayyata (Haruffa 6)'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={formInviteCode}
                    onChange={(e) => setFormInviteCode(e.target.value.toUpperCase())}
                    placeholder="ZAM202"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm font-mono uppercase tracking-widest focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmittingAccess}
                    className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{language === 'en' ? 'Join Family Circle' : 'Shiga Rukuni'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickDemoJoin}
                    disabled={isSubmittingAccess}
                    className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {language === 'en' ? 'Try Demo Circle (ZAM202)' : 'Gwada Rukunin Gwaji (ZAM202)'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateCircle} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {language === 'en' ? 'Family Circle Name' : 'Sunan Rukunin Iyali'}
                  </label>
                  <input
                    type="text"
                    value={formCircleName}
                    onChange={(e) => setFormCircleName(e.target.value)}
                    placeholder={language === 'en' ? 'e.g., Gidan Malam Bello' : 'misali: Gidan Malam Bello'}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {language === 'en' ? 'Your Display Name' : 'Sunanka'}
                  </label>
                  <input
                    type="text"
                    value={formMemberName}
                    onChange={(e) => setFormMemberName(e.target.value)}
                    placeholder={language === 'en' ? 'e.g., Ibrahim' : 'misali: Ibrahim'}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingAccess}
                  className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{language === 'en' ? 'Create Circle & Generate Code' : 'Kirkiro Rukuni da Lambar Gayyata'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 bg-teal-50/70 dark:bg-teal-950/20 border border-teal-200/70 dark:border-teal-900/40 rounded-3xl p-6 sm:p-7 space-y-4 text-left">
            <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="text-base font-black text-slate-950 dark:text-white font-display">
              {language === 'en' ? 'How Zumunci Circles Work' : 'Yadda Tsarin Zumunci Ke Aiki'}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'en'
                    ? 'Create a circle and share your 6-character code with parents, siblings, or caregivers.'
                    : 'Kirkiro rukuni sannan ku raba lambar gayyata mai haruffa 6 da iyaye da \'yan uwa.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'en'
                    ? 'Post quick mood check-ins so everyone knows how loved ones are feeling today.'
                    : 'Aika sakon yanayin lafiya na yau da kullum domin kowa ya san halin da \'yan uwa ke ciki.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'en'
                    ? 'Coordinate medication, hydration, and elder-care reminders together.'
                    : 'Ku tsara tunatarwar shan magani, shan ruwa, da kula da tsofaffi tare.'}
                </span>
              </li>
            </ul>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Daily Wellness Check-ins & Circle Members */}
          <div className="lg:col-span-7 space-y-6">
            {/* Post Check-in Card */}
            <form
              onSubmit={handlePostCheckin}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-slate-950 dark:text-white font-display flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>{language === 'en' ? 'Daily Wellness Check-in' : 'Gaisuwar Lafiya Ta Yau'}</span>
                </h3>
                <span className="text-[11px] font-bold text-slate-400">
                  {members.length} {language === 'en' ? 'members' : 'mambobi'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MOOD_OPTIONS.map((mood) => {
                  const active = selectedMood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => setSelectedMood(mood.id)}
                      className={`px-3 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-400'
                      }`}
                    >
                      {mood.icon}
                      <span>{language === 'en' ? mood.labelEn : mood.labelHa}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={checkinNote}
                  onChange={(e) => setCheckinNote(e.target.value)}
                  placeholder={
                    language === 'en'
                      ? 'Optional short note for your family (e.g., Rested well today)...'
                      : 'Karin bayani na zabi (misali: Na huta sosai yau)...'
                  }
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
                <button
                  type="submit"
                  disabled={isPostingCheckin}
                  className="px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {language === 'en' ? 'Post Check-in' : 'Aika Gaisuwa'}
                </button>
              </div>
            </form>

            {/* Recent Check-in Feed */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 text-left">
              <h4 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                {language === 'en' ? 'Recent Family Check-ins' : 'Gaisuwar Iyali Ta Kwanan Nan'}
              </h4>

              {checkins.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                  {language === 'en'
                    ? 'No check-ins yet. Share how you are feeling today!'
                    : 'Babu gaisuwa tukuna. Fara aika yadda kake ji yau!'}
                </p>
              ) : (
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {checkins.map((chk) => (
                    <motion.div
                      key={chk.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">{chk.member_name}</span>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getMoodBadgeStyle(chk.mood)}`}>
                          {formatMoodLabel(chk.mood)}
                        </span>
                      </div>
                      {chk.note && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{chk.note}</p>
                      )}
                      <p className="text-[10px] text-slate-400">
                        {new Date(chk.created_at).toLocaleString()}
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}

              {members.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    {language === 'en' ? 'Circle Members:' : 'Mambobi:'}
                  </span>
                  {members.map((m) => (
                    <span
                      key={m.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold"
                    >
                      {m.member_name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Shared Family Reminders */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-950 dark:text-white font-display flex items-center gap-2">
                <Bell className="w-4 h-4 text-teal-600" />
                <span>{language === 'en' ? 'Shared Family Reminders' : 'Tunatarwar Iyali'}</span>
              </h3>
              <span className="text-[11px] font-bold text-slate-400">
                {reminders.filter((r) => !r.is_done).length} {language === 'en' ? 'active' : 'saura'}
              </span>
            </div>

            <form onSubmit={handleAddReminder} className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800">
              <input
                type="text"
                value={reminderTitle}
                onChange={(e) => setReminderTitle(e.target.value)}
                placeholder={
                  language === 'en'
                    ? 'Add care, medication, or call reminder...'
                    : 'Kara tunatarwar magani ko kiran gaisuwa...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={reminderCategory}
                  onChange={(e) => setReminderCategory(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-semibold"
                >
                  <option value="medication">{language === 'en' ? 'Medication' : 'Magani'}</option>
                  <option value="care">{language === 'en' ? 'Elder Care' : 'Kulawar Dattawa'}</option>
                  <option value="check-in">{language === 'en' ? 'Check-in Call' : 'Kiran Gaisuwa'}</option>
                </select>
                <input
                  type="text"
                  value={reminderDueTime}
                  onChange={(e) => setReminderDueTime(e.target.value)}
                  placeholder={language === 'en' ? 'Time (e.g., 8:00 AM)' : 'Lokaci (8:00 AM)'}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={isAddingReminder || !reminderTitle.trim()}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Add Shared Reminder' : 'Kara Tunatarwa'}</span>
              </button>
            </form>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {reminders.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                  {language === 'en' ? 'No shared reminders yet.' : 'Babu tunatarwa tukuna.'}
                </p>
              ) : (
                reminders.map((rem) => (
                  <button
                    key={rem.id}
                    type="button"
                    onClick={() => handleToggleReminder(rem)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                      rem.is_done
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-teal-400'
                    }`}
                  >
                    {rem.is_done ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 space-y-1">
                      <p
                        className={`text-xs font-bold ${
                          rem.is_done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {rem.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                        {rem.category && (
                          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold uppercase">
                            {rem.category}
                          </span>
                        )}
                        {rem.due_time && (
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Clock className="w-3 h-3" />
                            {rem.due_time}
                          </span>
                        )}
                        {rem.created_by && <span>• {rem.created_by}</span>}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3. Hausa Storytelling & Caregiver / Healthy Ageing Corner */}
      <section className="space-y-6">
        <div className="text-left space-y-1">
          <h3 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-display flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span>
              {language === 'en'
                ? 'Hausa Storytelling & Healthy Ageing Corner'
                : 'Dakin Tatsuniyoyin Hausa da Kulawar Dattawa'}
            </span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {language === 'en'
              ? 'Bilingual stories, family conversation prompts, and practical elder-care tips for Northern Nigerian homes.'
              : 'Labaran al\'ada masu hikima, tambayoyin tattaunawa na iyali, da shawarwarin kula da tsofaffi.'}
          </p>
        </div>

        {/* Stories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div
              key={story.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4 text-left"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 text-[10px] font-black uppercase tracking-wider">
                  {story.category || (language === 'en' ? 'Hausa Story' : 'Labarin Hausa')}
                </span>
                <h4 className="text-base font-extrabold text-slate-950 dark:text-white font-display">
                  {language === 'en' ? story.title_en : story.title_ha}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {language === 'en' ? story.story_en : story.story_ha}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  <span>{language === 'en' ? 'Discussion Prompt' : 'Tambayar Tattaunawa'}</span>
                </span>
                <p className="text-xs font-semibold text-amber-950 dark:text-amber-100 leading-relaxed">
                  {language === 'en' ? story.prompt_en : story.prompt_ha}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Caregiver & Healthy Ageing Tips */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HEALTHY_AGEING_TIPS.map((tip, idx) => (
            <div
              key={idx}
              className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-left space-y-2"
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400">
                {language === 'en' ? 'Healthy Ageing & Caregiver Tip' : 'Shawarar Kula da Dattawa'}
              </span>
              <h5 className="text-sm font-extrabold text-slate-950 dark:text-white">
                {language === 'en' ? tip.titleEn : tip.titleHa}
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {language === 'en' ? tip.bodyEn : tip.bodyHa}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ZumunciView;
