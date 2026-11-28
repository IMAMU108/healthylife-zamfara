import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import {
  Sparkles,
  Send,
  Bot,
  User,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  Trash2,
  AlertTriangle,
  ShieldCheck,
  Plus,
  Download,
  History,
  MessageSquare,
  ChevronRight,
  RotateCcw,
  Volume2,
  PhoneCall,
  Activity,
  Layers,
  Cpu,
  RefreshCw,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import {
  sendAIHealthQuery,
  AIMessage,
  AIChatSession,
  getStoredChatSessions,
  saveChatSessions,
  getActiveSessionId,
  setActiveSessionId,
  createNewChatSession,
  deleteChatSession,
  checkServerAIStatus,
  getPreferredProvider,
  setPreferredProvider,
  AIStatus
} from '../services/aiService';
import { exportConsultationAsPdf } from '../utils/exportConsultationPdf';

interface AIHealthAssistantProps {
  language?: string;
  onNavigateView: (view: string) => void;
}

const TEMPLATE_TOPICS = [
  {
    icon: '🦟',
    titleEn: 'Malaria Prevention',
    titleHa: 'Rigakafin Zazzabin Cizon Sauro',
    promptEn: 'What are the most effective ways to prevent and manage malaria in Zamfara State?',
    promptHa: 'Wadanne hanyoyi ne suka fi dacewa wajen rigakafi da magance zazzabin cizon sauro a Jihar Zamfara?'
  },
  {
    icon: '🤰',
    titleEn: 'Maternal & Antenatal Care',
    titleHa: 'Kula da Masu Juna Biyu da Awo',
    promptEn: 'What essential antenatal milestones, nutritional habits, and warning signs should pregnant women in Zamfara know?',
    promptHa: 'Wadanne muhimman shawarwari ne suka kamata ga mata masu juna biyu game da awo, abinci mai gina jiki, da alamomin gaggawa?'
  },
  {
    icon: '👶',
    titleEn: 'Child Immunization Routine',
    titleHa: 'Alluran Rigakafin Yara',
    promptEn: 'What is the standard routine childhood immunization schedule from birth to 15 months at Primary Healthcare Centers?',
    promptHa: 'Menene tsarin alluran rigakafi na yara tun daga haihuwa zuwa watanni 15 a cibiyoyin kiwon lafiya?'
  },
  {
    icon: '🥗',
    titleEn: 'Moringa & Local Nutrition',
    titleHa: 'Amfanin Zogale da Abincin Gida',
    promptEn: 'How can local Northern Nigerian superfoods like Moringa (Zogale), millet, and groundnuts be used to combat malnutrition and boost health?',
    promptHa: 'Yaya za a yi amfani da Zogale, gero, dawa, da gyada domin inganta lafiya da magance karancin abinci mai gina jiki?'
  },
  {
    icon: '🐍',
    titleEn: 'Snakebite Emergency First Aid',
    titleHa: 'Taimakon Gaggawa na Cizon Maciji',
    promptEn: 'What are the critical do\'s and absolute don\'ts for snakebite emergency first aid before reaching FMC Gusau?',
    promptHa: 'Wadanne matakai ne ya kamata a dauka nan take idan maciji ya ciji mutum kafin isa babban asibiti?'
  },
  {
    icon: '🫀',
    titleEn: 'Blood Pressure & Diabetes',
    titleHa: 'Hawan Jini da Ciwon Suga',
    promptEn: 'How can adults in Zamfara manage hypertension and diabetes with diet, exercise, and regular clinic checkups?',
    promptHa: 'Yaya za a sarrafa hawan jini da ciwon suga ta hanyar abinci, motsa jiki, da duba lafiya a asibiti?'
  }
];

export const AIHealthAssistant: React.FC<AIHealthAssistantProps> = ({
  language: initialLanguage = 'en',
  onNavigateView
}) => {
  const [lang, setLang] = useState<'en' | 'ha'>(initialLanguage === 'ha' ? 'ha' : 'en');
  const [sessions, setSessions] = useState<AIChatSession[]>(() => {
    const saved = getStoredChatSessions();
    if (saved.length > 0) return saved;
    const initial = createNewChatSession(undefined, initialLanguage);
    return [initial];
  });

  const [activeSessionId, setActiveIdState] = useState<string>(() => {
    const saved = getStoredChatSessions();
    const active = getActiveSessionId();
    if (active && saved.some(s => s.id === active)) return active;
    return saved.length > 0 ? saved[0].id : '';
  });

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = activeSession ? activeSession.messages : [];

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [preferredProvider, setProviderState] = useState<'auto' | 'meta' | 'gemini' | 'local'>(() => getPreferredProvider());
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);
  const shouldAutoScrollRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Synchronize language prop
  useEffect(() => {
    setLang(initialLanguage === 'ha' ? 'ha' : 'en');
  }, [initialLanguage]);

  // Check server AI status on mount
  useEffect(() => {
    refreshAIStatus();
  }, []);

  const refreshAIStatus = async () => {
    setIsCheckingStatus(true);
    const status = await checkServerAIStatus();
    setAiStatus(status);
    setIsCheckingStatus(false);
  };

  const handleSetProvider = (provider: 'auto' | 'meta' | 'gemini' | 'local') => {
    setProviderState(provider);
    setPreferredProvider(provider);
    showToast(
      provider === 'meta'
        ? (lang === 'ha' ? 'An zabi Meta AI (Meta Llama)' : 'Active Provider: Meta AI (Meta Llama)')
        : provider === 'gemini'
        ? (lang === 'ha' ? 'An zabi Google Gemini' : 'Active Provider: Google Gemini')
        : provider === 'local'
        ? (lang === 'ha' ? 'An zabi Tsarin Bayanai na Gida' : 'Active Provider: Offline Knowledge Base')
        : (lang === 'ha' ? 'Tsarin Zabi na Kai-tsaye (Auto)' : 'Active Provider: Auto (Meta AI Priority)')
    );
  };

  // Scroll only the inner chat container after a new message is sent or received (skip initial mount)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (!shouldAutoScrollRef.current || !chatContainerRef.current) {
      return;
    }
    chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    if (!isLoading) {
      shouldAutoScrollRef.current = false;
    }
  }, [messages.length, isLoading]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateNewSession = () => {
    const newSession = createNewChatSession(undefined, lang);
    const updated = [newSession, ...sessions.filter(s => s.id !== newSession.id)];
    setSessions(updated);
    setActiveIdState(newSession.id);
    setActiveSessionId(newSession.id);
    setIsSidebarOpen(false);
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleSelectSession = (id: string) => {
    setActiveIdState(id);
    setActiveSessionId(id);
    setIsSidebarOpen(false);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteChatSession(id);
    setSessions(updated.length > 0 ? updated : [createNewChatSession(undefined, lang)]);
    if (activeSessionId === id) {
      const nextId = updated.length > 0 ? updated[0].id : '';
      setActiveIdState(nextId);
      setActiveSessionId(nextId);
    }
    showToast(lang === 'ha' ? 'An goge tattaunawar.' : 'Consultation session deleted.');
  };

  const handleExportTranscript = () => {
    if (!activeSession || activeSession.messages.length === 0) {
      showToast(lang === 'ha' ? 'Babu sakonnin da za a sauke.' : 'No messages in this session to export.');
      return;
    }
    try {
      exportConsultationAsPdf(activeSession, lang);
      showToast(lang === 'ha' ? 'An sauke rahoton PDF na tattaunawa.' : 'PDF consultation report downloaded.');
    } catch (err) {
      console.error('Failed to export PDF consultation report:', err);
      showToast(lang === 'ha' ? 'An kasa sauke rahoton PDF.' : 'Could not generate PDF report.');
    }
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || inputPrompt).trim();
    if (!textToSend || isLoading) return;
    shouldAutoScrollRef.current = true;

    const userMessage: AIMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    const targetSessionId = activeSession?.id || activeSessionId || `session-${Date.now()}`;
    let newSessions: AIChatSession[] = sessions;

    setInputPrompt('');
    setIsLoading(true);

    try {
      // Update active session in local state & storage
      const currentSessions = getStoredChatSessions();
      const activeIdx = currentSessions.findIndex(s => s.id === targetSessionId);

      if (activeIdx >= 0) {
        newSessions = [...currentSessions];
        const isFirst = newSessions[activeIdx].messages.length === 0;
        newSessions[activeIdx] = {
          ...newSessions[activeIdx],
          title: isFirst ? (textToSend.length > 35 ? `${textToSend.substring(0, 35)}...` : textToSend) : newSessions[activeIdx].title,
          messages: updatedMessages
        };
      } else {
        const newSess: AIChatSession = {
          id: targetSessionId,
          title: textToSend.length > 35 ? `${textToSend.substring(0, 35)}...` : textToSend,
          timestamp: new Date().toISOString(),
          messages: updatedMessages
        };
        newSessions = [newSess, ...currentSessions];
      }

      if (activeSessionId !== targetSessionId) {
        setActiveIdState(targetSessionId);
        setActiveSessionId(targetSessionId);
      }

      setSessions(newSessions);
      saveChatSessions(newSessions);

      const response = await sendAIHealthQuery(
        textToSend,
        updatedMessages,
        lang,
        preferredProvider
      );

      const assistantMessage: AIMessage = {
        id: `msg-${Date.now() + 1}-${Math.random().toString(36).substring(2, 6)}`,
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toISOString(),
        suggestions: response.suggestions,
        provider: response.providerName,
        providerId: response.provider,
        model: response.model,
        isLive: response.isLive
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      const finalSessions = newSessions.map(s => s.id === targetSessionId ? { ...s, messages: finalMessages } : s);
      shouldAutoScrollRef.current = true;
      setSessions(finalSessions);
      saveChatSessions(finalSessions);
    } catch (err: any) {
      console.error('Error generating AI response:', err);
      const offlineFallback = await sendAIHealthQuery(textToSend, updatedMessages, lang, 'local').catch(() => null);
      const errorMessage: AIMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content:
          offlineFallback?.reply ||
          (lang === 'ha'
            ? "An samu matsala wajen samun amsa daga AI. Da fatan za a sake gwadawa ko duba asibiti mafi kusa idan akwai gaggawa.\n\nThis information is for education only and is not a substitute for professional medical care."
            : "An unexpected network error occurred while communicating with the AI service. Please try again, or consult your nearest healthcare facility for medical guidance.\n\nThis information is for education only and is not a substitute for professional medical care."),
        timestamp: new Date().toISOString(),
        suggestions: offlineFallback?.suggestions,
        provider: offlineFallback?.providerName || 'Offline Knowledge Base',
        providerId: 'local',
        model: offlineFallback?.model || 'zamfara-offline-v4',
        isLive: false
      };
      const finalMessages = [...updatedMessages, errorMessage];
      const baseSessions = newSessions.some(s => s.id === targetSessionId)
        ? newSessions
        : [{ id: targetSessionId, title: textToSend.slice(0, 35), timestamp: new Date().toISOString(), messages: updatedMessages }, ...newSessions];
      const finalSessions = baseSessions.map(s => s.id === targetSessionId ? { ...s, messages: finalMessages } : s);
      shouldAutoScrollRef.current = true;
      setSessions(finalSessions);
      saveChatSessions(finalSessions);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast(lang === 'ha' ? 'An kwafe rubutun.' : 'Response copied to clipboard.');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleFeedback = (messageId: string, type: 'like' | 'dislike') => {
    const updated = sessions.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          messages: s.messages.map(m => {
            if (m.id === messageId) {
              return {
                ...m,
                liked: type === 'like' ? !m.liked : false,
                disliked: type === 'dislike' ? !m.disliked : false
              };
            }
            return m;
          })
        };
      }
      return s;
    });

    setSessions(updated);
    saveChatSessions(updated);
    showToast(lang === 'ha' ? 'Mun gode da ra\'ayoyinku!' : 'Thank you for your feedback!');
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/#|\*|`|\[.*?\]\(.*?\)/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText.substring(0, 400));
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
      showToast(lang === 'ha' ? 'Ana karantawa...' : 'Reading audio summary...');
    } else {
      showToast(lang === 'ha' ? 'Burauzarku ba ta goyi bayan sauti ba.' : 'Audio speech not supported on this browser.');
    }
  };

  return (
    <div id="ai-assistant-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-300">
      
      {/* 1. Header Banner with Authentic Meta AI Badge & Status */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-teal-500/20 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            {/* Meta AI Academy 2026 Submission Identification Badge */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-[11px] font-black uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-spin-slow" />
                <span>Powered by Meta AI</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300 text-[11px] font-bold">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                <span>Meta Llama 3.3 / 3.1</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Meta AI Academy Nigeria 2026</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-display tracking-tight text-white flex items-center gap-3">
              <span>HealthyLife AI</span>
              <span className="text-sm font-semibold text-teal-300 bg-teal-950/60 px-3 py-1 rounded-xl border border-teal-500/30">
                {lang === 'ha' ? 'Mataimakin Kiwon Lafiya' : 'Health Assistant'}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {lang === 'ha'
                ? 'Ingantaccen mataimakin kiwon lafiya mai aiki da fasahar Meta AI (Meta Llama). Yana bada shawarwarin rigakafin cututtuka, alluran rigakafi, kula da juna biyu, da asibitocin Jihar Zamfara cikin Turanci da Hausa.'
                : 'Empowered with real Meta AI (Meta Llama) technology. Receive verified disease prevention guidance, maternal health advice, nutrition tips, and direct navigation of healthcare facilities in Zamfara State.'}
            </p>
          </div>

          {/* Action Toolbar: Provider Selector & Controls */}
          <div className="flex flex-wrap items-center gap-2.5 bg-slate-950/60 backdrop-blur-md p-2.5 rounded-2xl border border-slate-800 self-start lg:self-auto">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black tracking-wider transition-all cursor-pointer ${
                  lang === 'en' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('ha')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black tracking-wider transition-all cursor-pointer ${
                  lang === 'ha' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                HA
              </button>
            </div>

            {/* Provider Selector Dropdown / Pill */}
            <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              <select
                value={preferredProvider}
                onChange={(e) => handleSetProvider(e.target.value as any)}
                className="bg-transparent text-white font-bold focus:outline-hidden cursor-pointer text-xs pr-1"
                aria-label="Select AI Provider"
              >
                <option value="auto" className="bg-slate-900 text-white">Auto (Meta AI Priority)</option>
                <option value="meta" className="bg-slate-900 text-white">Meta AI (Meta Llama)</option>
                <option value="gemini" className="bg-slate-900 text-white">Google Gemini (Backup)</option>
                <option value="local" className="bg-slate-900 text-white">Offline Public Health Base</option>
              </select>
            </div>

            {/* Refresh Server Status */}
            <button
              onClick={refreshAIStatus}
              title="Refresh AI Status"
              className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin text-teal-400' : ''}`} />
            </button>

            {/* Export Session as PDF Report */}
            <button
              onClick={handleExportTranscript}
              title={lang === 'ha' ? 'Sauke Rahoton PDF na Tattaunawa' : 'Export Consultation Report (PDF)'}
              className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {/* Mobile History Drawer Toggle */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <History className="w-3.5 h-3.5" />
              <span>{lang === 'ha' ? 'Tarihi' : 'History'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Medical Safety Warning & Emergency Callout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-8 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-2xl p-4 flex items-start gap-3 text-amber-900 dark:text-amber-200 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-extrabold uppercase tracking-wider text-[10px] text-amber-800 dark:text-amber-300">
              {lang === 'ha' ? 'Sanarwar Kiwon Lafiya' : 'Important Clinical Advisory'}
            </p>
            <p className="leading-relaxed">
              {lang === 'ha'
                ? 'Wannan bayanin na ilimantarwa ne kawai kuma ba zai maye gurbin ganin likita ba. Kar a jinkirta neman magani a asibiti.'
                : 'This assistant provides public health education and resources. It is not a substitute for professional medical diagnosis or personalized treatment.'}
            </p>
          </div>
        </div>

        <div className="md:col-span-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-2xl p-4 flex items-center justify-between gap-3 text-red-900 dark:text-red-200">
          <div className="space-y-0.5">
            <p className="font-extrabold uppercase tracking-wider text-[10px] text-red-700 dark:text-red-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              {lang === 'ha' ? 'Gaggawa a Zamfara' : 'Emergency Hotline'}
            </p>
            <p className="text-xs font-bold">112 (Toll Free) • FMC Gusau</p>
          </div>
          <a
            href="tel:112"
            className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center flex-shrink-0"
            title="Call Emergency Hotline"
          >
            <PhoneCall className="w-4 h-4 animate-bounce" />
          </a>
        </div>
      </div>

      {/* 3. Main Chat Workspace (Two Columns: Sidebar + Interactive Chat Window) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[640px]">
        
        {/* Left Column: Chat Sessions History & New Consultation Button */}
        <div className={`md:col-span-4 lg:col-span-3 flex flex-col space-y-4 ${
          isSidebarOpen ? 'block fixed inset-0 z-50 bg-slate-900/60 p-4 md:static md:p-0 md:bg-transparent' : 'hidden md:flex'
        }`}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 flex flex-col h-full shadow-xs space-y-4">
            
            {/* New Chat Button */}
            <button
              id="btn-new-chat-session"
              onClick={handleCreateNewSession}
              className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-extrabold px-4 py-3 rounded-2xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-md shadow-teal-500/10 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ha' ? 'Sabuwar Tattaunawa' : 'New Consultation'}</span>
            </button>

            {/* Session List */}
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[500px]">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  {lang === 'ha' ? 'Tsoffin Tattaunawa' : 'Recent Sessions'} ({sessions.length})
                </span>
                {isSidebarOpen && (
                  <button
                    onClick={() => setIsSidebarOpen(false)}
                    className="md:hidden text-xs font-bold text-slate-500 hover:text-slate-800"
                  >
                    Close
                  </button>
                )}
              </div>

              {sessions.map((sess) => {
                const isActive = sess.id === activeSessionId;
                return (
                  <div
                    key={sess.id}
                    onClick={() => handleSelectSession(sess.id)}
                    className={`group relative flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all duration-200 ${
                      isActive
                        ? 'bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800/60 text-teal-900 dark:text-teal-200 font-bold shadow-xs'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden flex-1">
                      <MessageSquare className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />
                      <span className="text-xs truncate">{sess.title || (lang === 'ha' ? 'Tattaunawa' : 'Consultation')}</span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteSession(sess.id, e)}
                      title="Delete Session"
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 dark:hover:bg-red-950/60 text-slate-400 hover:text-red-600 rounded-lg transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom Quick Links to Zamfara Directories */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
              <button
                onClick={() => onNavigateView('hospitals')}
                className="w-full text-left px-3 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 flex items-center justify-between font-semibold"
              >
                <span>{lang === 'ha' ? 'Duba Asibitoci' : 'Hospital Directory'}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigateView('firstaid')}
                className="w-full text-left px-3 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 flex items-center justify-between font-semibold"
              >
                <span>{lang === 'ha' ? 'Taimakon Gaggawa' : 'First Aid Guides'}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Active Conversation Canvas */}
        <div className="md:col-span-8 lg:col-span-9 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden min-h-[600px]">
          
          {/* Chat Canvas Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-600 text-white flex items-center justify-center shadow-xs">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 font-display flex items-center gap-2">
                  <span>{activeSession ? activeSession.title : 'HealthyLife AI'}</span>
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {lang === 'ha' ? 'Tattaunawa mai amfani da Meta AI' : 'Active Meta AI Consultation'}
                </p>
              </div>
            </div>

            {/* Clear active chat */}
            <button
              onClick={() => {
                if (activeSession) {
                  const updated = sessions.map(s => s.id === activeSession.id ? { ...s, messages: [] } : s);
                  setSessions(updated);
                  saveChatSessions(updated);
                  showToast(lang === 'ha' ? 'An share sakonnin.' : 'Chat cleared.');
                }
              }}
              title="Clear Messages in this session"
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">{lang === 'ha' ? 'Share' : 'Clear'}</span>
            </button>
          </div>

          {/* Messages Body */}
          <div ref={chatContainerRef} className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6 max-h-[520px]">
            {messages.length === 0 ? (
              /* Empty State with Template Prompt Cards */
              <div className="space-y-6 py-6 animate-in fade-in duration-300">
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 mx-auto flex items-center justify-center border border-teal-500/20 shadow-xs">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 font-display">
                    {lang === 'ha' ? 'Ta yaya zan iya taimaka muku yau?' : 'How can HealthyLife AI assist your health today?'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {lang === 'ha'
                      ? 'Kuna iya danna daya daga cikin tambayoyin da aka shirya a kasa ko rubuta tambayarku kai-tsaye cikin Hausa ko Turanci.'
                      : 'Select a verified public health topic below or type your custom inquiry in English or Hausa.'}
                  </p>
                </div>

                {/* Template Prompt Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {TEMPLATE_TOPICS.map((topic, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(lang === 'ha' ? topic.promptHa : topic.promptEn)}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-teal-50/80 dark:hover:bg-teal-950/40 border border-slate-200/80 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700/60 text-left transition-all duration-200 group cursor-pointer hover:-translate-y-0.5 shadow-xs"
                    >
                      <span className="text-2xl block mb-2">{topic.icon}</span>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 mb-1 leading-snug">
                        {lang === 'ha' ? topic.titleHa : topic.titleEn}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {lang === 'ha' ? topic.promptHa : topic.promptEn}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Render Conversation Messages */
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-600 text-white flex items-center justify-center flex-shrink-0 mt-1 shadow-xs">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div className={`max-w-[85%] sm:max-w-[75%] space-y-2 ${isUser ? 'items-end' : 'items-start'}`}>
                      {/* Message Bubble */}
                      <div
                        className={`p-4 sm:p-5 rounded-3xl text-xs sm:text-sm leading-relaxed ${
                          isUser
                            ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-tr-xs shadow-md shadow-teal-600/10'
                            : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-slate-800 dark:text-slate-100 rounded-tl-xs shadow-xs'
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-display prose-headings:text-slate-900 dark:prose-headings:text-white prose-p:leading-relaxed prose-li:my-0.5">
                            <Markdown>{msg.content}</Markdown>
                          </div>
                        )}
                      </div>

                      {/* Footer Actions (Provider tag, copy, feedback, suggestions) */}
                      {!isUser && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
                          {/* Technology / Source Badge (Live vs. Offline) */}
                          <div className="flex items-center gap-1.5">
                            {(() => {
                              const isOffline =
                                msg.isLive === false ||
                                msg.providerId === 'local' ||
                                (msg.provider || '').toLowerCase().includes('offline');
                              const isGemini =
                                msg.providerId === 'gemini' ||
                                (msg.provider || '').toLowerCase().includes('gemini');
                              const sourceLabel = isOffline
                                ? lang === 'ha'
                                  ? 'Tushen Ilimin Gida'
                                  : 'Offline Knowledge Base'
                                : isGemini
                                ? lang === 'ha'
                                  ? 'Gemini AI Kai Tsaye'
                                  : 'Live Gemini AI'
                                : lang === 'ha'
                                ? 'Meta AI Kai Tsaye'
                                : 'Live Meta AI';

                              return (
                                <span
                                  className={`px-2 py-0.5 rounded-md border font-bold text-[10px] flex items-center gap-1.5 ${
                                    isOffline
                                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300'
                                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isOffline ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`}
                                  />
                                  <Sparkles className={`w-2.5 h-2.5 ${isOffline ? 'text-amber-500' : 'text-teal-500'}`} />
                                  <span>{sourceLabel}</span>
                                </span>
                              );
                            })()}
                            {msg.model && (
                              <span className="text-[10px] text-slate-400 hidden sm:inline">
                                ({msg.model})
                              </span>
                            )}
                          </div>

                          {/* Quick Action Buttons */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopyMessage(msg.id, msg.content)}
                              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                              title="Copy response"
                            >
                              {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>

                            <button
                              onClick={() => handleSpeak(msg.content)}
                              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                              title="Read audio aloud"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleFeedback(msg.id, 'like')}
                              className={`p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors ${
                                msg.liked ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-700'
                              }`}
                              title="Helpful"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleFeedback(msg.id, 'dislike')}
                              className={`p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors ${
                                msg.disliked ? 'text-rose-500' : 'text-slate-400 hover:text-slate-700'
                              }`}
                              title="Needs improvement"
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Interactive Follow-Up Suggestions */}
                      {!isUser && msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="pt-2 space-y-1.5">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                            {lang === 'ha' ? 'Tambayoyi Masu Alaka:' : 'Recommended Follow-up Inquiries:'}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.suggestions.map((sug, sIdx) => (
                              <button
                                key={sIdx}
                                onClick={() => handleSendMessage(sug)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 hover:bg-teal-50 dark:hover:bg-teal-950/60 border border-slate-200/60 dark:border-slate-700/60 hover:border-teal-300 dark:hover:border-teal-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-all text-left cursor-pointer"
                              >
                                {sug}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center flex-shrink-0 mt-1">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </motion.div>
                );
              })
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3.5 items-start"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Bot className="w-4 h-4 animate-pulse" />
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 p-4 rounded-3xl rounded-tl-xs shadow-xs space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    <span>{lang === 'ha' ? 'Meta AI tana shirya bayani...' : 'Meta AI is synthesizing medical guidance...'}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}

          </div>

          {/* Chat Canvas Input Box */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-end gap-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-transparent transition-all"
            >
              <textarea
                ref={inputRef}
                rows={2}
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  lang === 'ha'
                    ? 'Rubuta tambayarka kan lafiya a nan (misali: "Yaya ake rigakafin zazzabin cizon sauro?")...'
                    : 'Ask any health question (e.g. "What are early symptoms of malaria in children?")...'
                }
                className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden resize-none font-medium leading-relaxed"
              />

              <button
                type="submit"
                disabled={isLoading || !inputPrompt.trim()}
                className="p-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 disabled:opacity-40 text-white rounded-xl shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed flex-shrink-0"
                title="Send Inquiry"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 font-semibold">
              <span>{lang === 'ha' ? 'Latsa Enter don aikawa' : 'Press Enter to submit'}</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                <span>Meta AI Verified Engine</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toast Portal */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-teal-500/30 flex items-center gap-2.5 text-xs font-bold"
          >
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIHealthAssistant;
