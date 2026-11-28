import React, { useState, useEffect } from 'react';
import {
  Activity,
  Heart,
  Search,
  Filter,
  PhoneCall,
  FileText,
  MapPin,
  Calculator,
  ShieldAlert,
  Send,
  CheckCircle2,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Globe,
  Lock,
  LogOut,
  Check,
  X,
  AlertCircle,
  Info,
  Calendar,
  Building2,
  Menu,
  BookOpen,
  Image,
  Play,
  File,
  Download,
  Sparkles,
  Save,
  Upload,
  Eye,
  Tag,
  Paperclip,
  CheckSquare,
  Dumbbell,
  Clock,
  ShieldCheck,
  HelpCircle,
  HardDrive,
  FileSpreadsheet,
  Film,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Share2,
  Printer,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  ArrowUp,
  Sun,
  Moon,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  AlertTriangle,
  Award,
  Flame,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { translations, Language } from './lib/translations';
import { localDB, isSupabaseConfigured, Article, Hospital, UserFeedback, HealthResource, MediaItem } from './lib/supabase';
import Homepage from './components/Homepage';
import { MediaLibrary } from './components/MediaLibrary';
import { RichTextEditor } from './components/RichTextEditor';
import { CampaignsView, FeaturedCampaignsCarousel } from './components/CampaignsView';
import { FirstAidView } from './components/FirstAidView';
import { MedicinesView } from './components/MedicinesView';
import ArticleDetailsView from './components/ArticleDetailsView';
import AIHealthAssistant from './components/AIHealthAssistant';
import TunaniView from './components/TunaniView';
import ZumunciView from './components/ZumunciView';
import { ScrollManager } from './components/ScrollManager';

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  children: React.ReactNode;
}

function ProtectedRoute({ isAuthenticated, children }: ProtectedRouteProps) {
  if (!isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
}

// Premium Skeleton Loading States
function ViewSkeleton({ type }: { type: string }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-pulse">
      {/* Header Skeleton block */}
      <div className="space-y-3.5 text-left">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-full w-32" />
        <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-2xl w-2/3 max-w-lg" />
        <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-full max-w-2xl" />
      </div>

      {type === 'articles' || type === 'home' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 space-y-5 shadow-xs">
              <div className="aspect-[16/10] bg-slate-200/80 dark:bg-slate-800/80 rounded-2xl w-full" />
              <div className="space-y-3">
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-24" />
                <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-11/12" />
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-full" />
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-5/6" />
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center">
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-20" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : type === 'hospitals' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-6 space-y-6 shadow-xs">
              <div className="aspect-[16/10] bg-slate-200/80 dark:bg-slate-800/80 rounded-2xl w-full" />
              <div className="space-y-3">
                <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-2/3" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-1/2" />
              </div>
              <div className="flex gap-2 pt-1">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-16" />
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-20" />
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center">
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-24" />
                <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : type === 'resources' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-6 space-y-6 shadow-xs">
              <div className="flex justify-between items-start">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-20" />
                <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-2xl w-10" />
              </div>
              <div className="space-y-3">
                <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-full" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-5/6" />
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center">
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-20" />
                <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-100 dark:border-slate-800/80 p-8 space-y-6 max-w-3xl mx-auto shadow-xs">
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/3" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-full" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-5/6" />
          <div className="h-32 bg-slate-200/80 dark:bg-slate-800/80 rounded-2xl w-full" />
          <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/4 align-right" />
        </div>
      )}
    </div>
  );
}

// Helper component for animated statistics counters
function AnimatedCounter({ target, suffix = "", prefix = "" }: { target: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const duration = 1500; // 1.5 seconds

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [target]);

  return (
    <span>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  // Sync theme to root html tag
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // General State
  const [language, setLanguage] = useState<Language>('en');
  const [view, setView] = useState<'home' | 'articles' | 'hospitals' | 'bmi' | 'emergency' | 'feedback' | 'admin' | 'resources' | 'campaigns' | 'firstaid' | 'medicines' | 'ai-assistant' | 'tunani' | 'zumunci'>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openNavDropdown, setOpenNavDropdown] = useState<'care' | 'find' | null>(null);
  const desktopNavRef = React.useRef<HTMLElement>(null);
  const mainScrollRef = React.useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (desktopNavRef.current && !desktopNavRef.current.contains(event.target as Node)) {
        setOpenNavDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenNavDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Premium User Experience Package States
  const [scrolled, setScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isViewLoading, setIsViewLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  interface Toast {
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (type: 'success' | 'error' | 'warning' | 'info' = 'success', message: string, duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  };

  // Scroll event listeners
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Smooth Tab/View Loader Simulation
  useEffect(() => {
    setIsViewLoading(true);
    const timer = setTimeout(() => {
      setIsViewLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [view]);

  // Home Specific Redesign States
  const [activeCampaignIdx, setActiveCampaignIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Dynamic Data States (read from simulation / Supabase fallback)
  const [articles, setArticles] = useState<Article[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);

  // Load and sync data
  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setArticles(localDB.getArticles());
    setHospitals(localDB.getHospitals());
    setFeedbacks(localDB.getFeedback());
    setResources(localDB.getResources());
    setMedia(localDB.getMedia());
  };

  // Translation helper
  const t = (key: keyof typeof translations.en): string => {
    return translations[language][key] || translations['en'][key] || String(key);
  };

  // Article View/Search states
  const [articleSearch, setArticleSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeArticleModal, setActiveArticleModal] = useState<Article | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [commentForm, setCommentForm] = useState({ name: '', email: '', message: '' });
  const [votedArticles, setVotedArticles] = useState<Record<number, 'helpful' | 'unhelpful'>>({});

  // Hospital View/Search states
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [selectedLga, setSelectedLga] = useState('all');

  // BMI states
  const [weight, setWeight] = useState<number>(70);
  const [height, setHeight] = useState<number>(170);
  const [bmiResult, setBmiResult] = useState<number | null>(null);
  const [bmiCategory, setBmiCategory] = useState<'underweight' | 'normal' | 'overweight' | 'obese' | null>(null);

  const calculateBMI = (w: number, h: number) => {
    const heightInMeters = h / 100;
    const computedBmi = parseFloat((w / (heightInMeters * heightInMeters)).toFixed(1));
    setBmiResult(computedBmi);

    if (computedBmi < 18.5) {
      setBmiCategory('underweight');
    } else if (computedBmi >= 18.5 && computedBmi < 25) {
      setBmiCategory('normal');
    } else if (computedBmi >= 25 && computedBmi < 30) {
      setBmiCategory('overweight');
    } else {
      setBmiCategory('obese');
    }
  };

  // Trigger default BMI calculation on load or change
  useEffect(() => {
    calculateBMI(weight, height);
  }, [weight, height]);

  // Campaign Carousel auto-rotation timer
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCampaignIdx((prev) => (prev + 1) % 5);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Feedback Submission Form State
  const [feedbackForm, setFeedbackForm] = useState({
    user_name: '',
    email: '',
    message: ''
  });
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackForm.user_name || !feedbackForm.email || !feedbackForm.message) return;
    
    setIsSubmittingFeedback(true);
    setTimeout(() => {
      localDB.addFeedback(feedbackForm);
      setFeedbackForm({ user_name: '', email: '', message: '' });
      setFeedbackSuccess(true);
      setIsSubmittingFeedback(false);
      refreshData();
      addToast('success', language === 'en' ? 'Feedback submitted successfully! Thank you for helping us improve.' : 'An tura rahoton nasara! Na gode da taimaka mana mu gyara.');
      
      // Clear success alert after 4 seconds
      setTimeout(() => setFeedbackSuccess(false), 4000);
    }, 800);
  };

  // Admin state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminTab, setAdminTab] = useState<'articles' | 'hospitals' | 'feedback' | 'media' | 'resources' | 'campaigns' | 'firstaid' | 'medicines'>('articles');

  // Forgot PIN State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState<'verify' | 'new_pin'>('verify');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccessBanner, setResetSuccessBanner] = useState('');

  // Navigation & Routing Hooks
  const navigate = useNavigate();

  // Check if session exists in localStorage
  useEffect(() => {
    const cachedUser = localDB.getCurrentUser();
    if (cachedUser) {
      setIsAdminLoggedIn(true);
    }
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setResetSuccessBanner('');
    
    localDB.login(adminEmail, adminPassword).then((res) => {
      if (res.error) {
        setAdminError(res.error.message);
        addToast('error', language === 'en' ? `Login failed: ${res.error.message}` : `Shiga bai yi nasara ba: ${res.error.message}`);
      } else {
        setIsAdminLoggedIn(true);
        setAdminEmail('');
        setAdminPassword('');
        refreshData();
        addToast('success', language === 'en' ? 'Welcome back! Administrator session started.' : 'Barka da dawowa! An fara zaman gudanarwa.');
        navigate('/admin/dashboard');
      }
    });
  };

  const handleAdminLogout = () => {
    localDB.logout();
    setIsAdminLoggedIn(false);
    setAdminEmail('');
    setAdminPassword('');
    setAdminError('');
    setResetSuccessBanner('');
    addToast('info', language === 'en' ? 'Administrator logged out successfully.' : 'An fita daga zaman gudanarwa cikin nasara.');
    navigate('/admin');
  };

  const handleVerifyEmailForReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    localDB.verifyResetEmail(resetEmail).then((res) => {
      if (res.success) {
        setResetStep('new_pin');
        addToast('success', language === 'en' ? 'Email verified! Please choose your new PIN.' : 'An tabbatar da imel! Da fatan za a zabi sabon PIN.');
      } else {
        const errorMsg = res.error || (language === 'en'
          ? "Invalid email address or request. Please try again."
          : "Wannan imel din bai dace ba. Da fatan a sake gwadawa.");
        setResetError(errorMsg);
        addToast('error', errorMsg);
      }
    });
  };

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');

    if (!/^\d{4}$/.test(newPin)) {
      const errorMsg = language === 'en'
        ? "The PIN must be exactly 4 digits."
        : "PIN din dole ne ya kasance lambobi 4 daidai.";
      setResetError(errorMsg);
      addToast('error', errorMsg);
      return;
    }

    if (newPin !== confirmNewPin) {
      const errorMsg = language === 'en'
        ? "The PINs do not match. Please confirm your new PIN."
        : "PIN din basu dace ba. Da fatan a sake tabbatarwa.";
      setResetError(errorMsg);
      addToast('error', errorMsg);
      return;
    }

    localDB.updatePin(resetEmail, newPin).then((res) => {
      if (res.success) {
        // Close modal and reset fields
        setIsResetModalOpen(false);
        setResetEmail('');
        setNewPin('');
        setConfirmNewPin('');
        setResetStep('verify');
        
        // Set success banner message
        const bannerMsg = language === 'en'
          ? "Your PIN has been updated successfully. Please log in with your new PIN."
          : "An sabunta PIN dinku cikin nasara. Da fatan za a shiga da sabon PIN.";
        setResetSuccessBanner(bannerMsg);
        addToast('success', bannerMsg);
      } else {
        const errorMsg = res.error || (language === 'en'
          ? "Failed to update PIN. Please try again."
          : "Sabunta PIN bai yi nasara ba. Da fatan a sake gwadawa.");
        setResetError(errorMsg);
        addToast('error', errorMsg);
      }
    });
  };

  // Admin CMS CRUD Operations
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [editingHospital, setEditingHospital] = useState<Partial<Hospital> | null>(null);
  const [isAddingArticle, setIsAddingArticle] = useState(false);
  const [isAddingHospital, setIsAddingHospital] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number | string; type: 'article' | 'hospital' } | null>(null);

  // Health Resources & Media Library States
  const [resources, setResources] = useState<HealthResource[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceCategory, setResourceCategory] = useState<'all' | HealthResource['category']>('all');
  
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video' | 'pdf' | 'other'>('all');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedMediaId, setCopiedMediaId] = useState<string | null>(null);

  const [isAddingResource, setIsAddingResource] = useState(false);
  const [editingResource, setEditingResource] = useState<Partial<HealthResource> | null>(null);
  const [resourceForm, setResourceForm] = useState({
    title_en: '',
    title_ha: '',
    description_en: '',
    description_ha: '',
    file_name: '',
    file_size: 0,
    file_type: 'pdf',
    file_url: '',
    category: 'brochures' as HealthResource['category']
  });

  // Search and filter load trigger simulation
  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setIsSearching(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [articleSearch, hospitalSearch, resourceSearch, selectedCategory, selectedLga, resourceCategory]);

  // Article Form State
  const [articleForm, setArticleForm] = useState({
    title_en: '',
    title_ha: '',
    content_en: '',
    content_ha: '',
    category: 'health_tips' as Article['category'],
    author: 'Zainab Muhammad',
    featured_image: '',
    image_gallery: [] as string[],
    video_type: 'none' as 'upload' | 'embed' | 'none',
    video_url: '',
    pdf_url: '',
    attachments: [] as { name: string; size: number; type: string; url: string; }[],
    reading_time: '3 mins',
    tags: [] as string[],
    is_featured: false,
    status: 'published' as 'draft' | 'published',
    exercise_details: {
      equipment: '',
      duration: '',
      difficulty: 'easy' as 'easy' | 'medium' | 'hard',
      precautions: '',
      instructions: '',
      health_benefits: ''
    },
    medicine_details: {
      name: '',
      purpose: '',
      side_effects: '',
      precautions: '',
      storage: '',
      disclaimer: 'This medicine information is for educational purposes. Consult a doctor before use.'
    },
    first_aid_details: {
      situation: '',
      symptoms: '',
      steps: '',
      what_not_to_do: '',
      when_to_seek_medical: ''
    }
  });

  // Hospital Form State
  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    location: '',
    contact_number: '',
    services: '',
    latitude: '',
    longitude: ''
  });

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingArticle && editingArticle.id) {
      localDB.updateArticle(editingArticle.id, {
        ...editingArticle,
        last_updated: new Date().toISOString()
      });
      setEditingArticle(null);
      addToast('success', language === 'en' ? 'Article updated successfully!' : 'An sabunta labarin cikin nasara!');
    } else {
      localDB.addArticle({
        ...articleForm,
        last_updated: new Date().toISOString()
      });
      setArticleForm({
        title_en: '',
        title_ha: '',
        content_en: '',
        content_ha: '',
        category: 'health_tips',
        author: 'Zainab Muhammad',
        featured_image: '',
        image_gallery: [],
        video_type: 'none',
        video_url: '',
        pdf_url: '',
        attachments: [],
        reading_time: '3 mins',
        tags: [],
        is_featured: false,
        status: 'published',
        exercise_details: {
          equipment: '',
          duration: '',
          difficulty: 'easy',
          precautions: '',
          instructions: '',
          health_benefits: ''
        },
        medicine_details: {
          name: '',
          purpose: '',
          side_effects: '',
          precautions: '',
          storage: '',
          disclaimer: 'This medicine information is for educational purposes. Consult a doctor before use.'
        },
        first_aid_details: {
          situation: '',
          symptoms: '',
          steps: '',
          what_not_to_do: '',
          when_to_seek_medical: ''
        }
      });
      setIsAddingArticle(false);
      addToast('success', language === 'en' ? 'Article published successfully!' : 'An buga labarin cikin nasara!');
    }
    refreshData();
  };
  
  const insertMarkdown = (isEn: boolean, syntax: string, placeholder: string) => {
    const textareaId = isEn ? 'art-form-content-en' : 'art-form-content-ha';
    const textarea = document.getElementById(textareaId) as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end) || placeholder;

    const replacement = syntax.replace('$', selectedText);
    const newContent = text.substring(0, start) + replacement + text.substring(end);

    if (isEn) {
      if (editingArticle) {
        setEditingArticle({ ...editingArticle, content_en: newContent });
      } else {
        setArticleForm({ ...articleForm, content_en: newContent });
      }
    } else {
      if (editingArticle) {
        setEditingArticle({ ...editingArticle, content_ha: newContent });
      } else {
        setArticleForm({ ...articleForm, content_ha: newContent });
      }
    }

    setTimeout(() => {
      textarea.focus();
      const newStart = start + syntax.indexOf('$');
      const newEnd = newStart + selectedText.length;
      textarea.setSelectionRange(newStart, newEnd);
    }, 50);
  };

  // Multimedia CMS Helpers & File Upload Handlers
  const validateFile = (file: File) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // pptx
      'application/zip',
      'application/x-zip-compressed',
      'image/jpeg',
      'image/png',
      'video/mp4'
    ];
    
    const maxBytes = 50 * 1024 * 1024; // 50MB max limit
    
    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['pdf', 'docx', 'xlsx', 'pptx', 'zip', 'jpg', 'jpeg', 'png', 'mp4'];
    
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension || '')) {
      return { 
        valid: false, 
        reason: 'Unsupported file format. Supported formats: PDF, DOCX, XLSX, PPTX, ZIP, JPG, PNG, MP4.' 
      };
    }
    
    if (file.size > maxBytes) {
      return { 
        valid: false, 
        reason: 'File exceeds maximum size limit of 50MB.' 
      };
    }
    
    return { valid: true };
  };

  const handleUploadFile = (file: File, onSuccess?: (url: string, name: string, size: number, type: string) => void) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      setUploadError(validation.reason || null);
      return;
    }
    
    setUploadError(null);
    setUploadProgress(10);
    
    // Simulate uploading progress bar
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return null;
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 15;
      });
    }, 100);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);
        
        const fileDataUrl = e.target?.result as string || '';
        
        // Add file to central simulated media library
        const newMedia = localDB.addMedia({
          id: 'med-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          url: fileDataUrl
        });
        
        refreshData();
        setUploadProgress(null);
        if (onSuccess) {
          onSuccess(newMedia.url, file.name, file.size, file.type);
        }
      }, 500);
    };
    
    reader.onerror = () => {
      clearInterval(interval);
      setUploadProgress(null);
      setUploadError('Failed to read file content.');
    };
    
    try {
      reader.readAsDataURL(file);
    } catch (err) {
      clearInterval(interval);
      setUploadProgress(null);
      setUploadError('Error processing file.');
    }
  };

  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingResource && editingResource.id) {
      localDB.updateResource(editingResource.id, editingResource);
      setEditingResource(null);
      addToast('success', language === 'en' ? 'Resource updated successfully!' : 'An sabunta takardar cikin nasara!');
    } else {
      localDB.addResource(resourceForm);
      setResourceForm({
        title_en: '',
        title_ha: '',
        description_en: '',
        description_ha: '',
        file_name: '',
        file_size: 0,
        file_type: 'pdf',
        file_url: '',
        category: 'brochures'
      });
      setIsAddingResource(false);
      addToast('success', language === 'en' ? 'Resource added successfully!' : 'An kara sabuwar takarda cikin nasara!');
    }
    refreshData();
  };

  const handleDeleteResource = (id: number) => {
    localDB.deleteResource(id);
    refreshData();
    addToast('success', language === 'en' ? 'Resource deleted successfully.' : 'An goge takarda cikin nasara.');
  };

  const handleDeleteMedia = (id: string) => {
    localDB.deleteMedia(id);
    refreshData();
    addToast('success', language === 'en' ? 'Media file deleted successfully.' : 'An goge hoton/bidiyon cikin nasara.');
  };

  const handleSaveHospital = (e: React.FormEvent) => {
    e.preventDefault();
    const servicesArray = hospitalForm.services.split(',').map(s => s.trim()).filter(Boolean);
    const parsedHospital = {
      name: hospitalForm.name,
      location: hospitalForm.location,
      contact_number: hospitalForm.contact_number,
      services: servicesArray,
      latitude: hospitalForm.latitude ? parseFloat(hospitalForm.latitude) : null,
      longitude: hospitalForm.longitude ? parseFloat(hospitalForm.longitude) : null
    };

    if (editingHospital && editingHospital.id) {
      const updatedServices = typeof editingHospital.services === 'string'
        ? (editingHospital.services as string).split(',').map(s => s.trim()).filter(Boolean)
        : editingHospital.services;
      
      localDB.updateHospital(editingHospital.id, {
        ...editingHospital,
        services: updatedServices
      });
      setEditingHospital(null);
      addToast('success', language === 'en' ? 'Hospital directory updated successfully!' : 'An sabunta bayanin asibitin cikin nasara!');
    } else {
      localDB.addHospital(parsedHospital);
      setHospitalForm({
        name: '',
        location: '',
        contact_number: '',
        services: '',
        latitude: '',
        longitude: ''
      });
      setIsAddingHospital(false);
      addToast('success', language === 'en' ? 'Hospital directory entry added!' : 'An kara asibiti cikin nasara!');
    }
    refreshData();
  };

  const handleDeleteArticle = (id: number) => {
    setDeleteTarget({ id, type: 'article' });
  };

  const handleDeleteHospital = (id: number) => {
    setDeleteTarget({ id, type: 'hospital' });
  };

  const handleToggleFeedback = (id: number) => {
    localDB.toggleFeedbackResolved(id);
    refreshData();
    addToast('success', language === 'en' ? 'Feedback resolution status updated!' : 'An sabunta matsayin rahoton!');
  };

  // Filter logic
  const filteredArticles = articles.filter(art => {
    const matchesSearch = 
      art.title_en.toLowerCase().includes(articleSearch.toLowerCase()) ||
      art.title_ha.toLowerCase().includes(articleSearch.toLowerCase()) ||
      art.content_en.toLowerCase().includes(articleSearch.toLowerCase()) ||
      art.content_ha.toLowerCase().includes(articleSearch.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || art.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredHospitals = hospitals.filter(hosp => {
    const matchesSearch =
      hosp.name.toLowerCase().includes(hospitalSearch.toLowerCase()) ||
      hosp.services.some(srv => srv.toLowerCase().includes(hospitalSearch.toLowerCase())) ||
      hosp.location.toLowerCase().includes(hospitalSearch.toLowerCase());
    
    const matchesLga = selectedLga === 'all' || hosp.location.toLowerCase().includes(selectedLga.toLowerCase());
    return matchesSearch && matchesLga;
  });

  // Professional visual asset mapping helpers
  const getArticleImage = (id: number, category: string, article?: Article | Partial<Article> | null) => {
    if (article && article.featured_image) return article.featured_image;
    if (id === 1) return "https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&q=80&w=800"; // Malaria
    if (id === 2) return "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&q=80&w=800"; // Hydration
    if (id === 3) return "/src/assets/images/healthy_nutrition_1783100105458.jpg"; // Moringa
    if (id === 4) return "/src/assets/images/maternal_health_campaign_1783100092914.jpg"; // Postnatal checkup
    
    // fallbacks
    if (category === 'disease_prevention') return "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800";
    if (category === 'nutrition') return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800";
    if (category === 'exercise') return "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800";
    return "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80&w=800";
  };

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : url;
  };

  const getHospitalImage = (id: number) => {
    const images = [
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=800", // FMC Gusau
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800", // Yeriman Bakura
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800", // Kaura Namoda
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800", // Talata Mafara
      "https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&q=80&w=800", // Tsafe
      "https://images.unsplash.com/photo-1504813184591-01552ff75c65?auto=format&fit=crop&q=80&w=800", // Shinkafi
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=800"  // Maru
    ];
    return images[(id - 1) % images.length];
  };

  // State for collapsible FAQ
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Zamfara LGAs list
  const ZAMFARA_LGAS = [
    "Gusau", "Kaura Namoda", "Talata Mafara", "Tsafe", "Shinkafi", "Maru", 
    "Anka", "Zurmi", "Bakura", "Bukkuyum", "Bungudu", "Gummi", "Maradun", "Birnin Magaji"
  ];

  const renderAdminLoginBox = () => (
    <div id="admin-login-box" className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 md:p-8 space-y-6 text-slate-800 dark:text-slate-200">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-700">
          <Lock className="w-6 h-6 text-teal-600 dark:text-teal-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-display">{t('adminTitle')}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs">{t('adminSubtitle')}</p>
      </div>

      {resetSuccessBanner && (
        <div id="admin-reset-success-banner" className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex gap-3 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <p className="font-semibold">{resetSuccessBanner}</p>
        </div>
      )}

      <form id="admin-login-form" onSubmit={handleAdminLogin} className="space-y-4">
        <div className="space-y-1.5 text-left">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{t('emailLabel')}</label>
          <input
            id="admin-email"
            type="email"
            required
            placeholder="Enter Email Address"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-100 focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 text-sm font-semibold"
          />
        </div>

        <div className="space-y-1.5 text-left">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              {language === 'en' ? '4-Digit PIN' : 'PIN mai lambobi 4'}
            </label>
            <button
              type="button"
              id="forgot-pin-trigger"
              onClick={() => {
                setResetEmail('');
                setResetStep('verify');
                setResetError('');
                setNewPin('');
                setConfirmNewPin('');
                setIsResetModalOpen(true);
              }}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 transition-colors focus:outline-none cursor-pointer"
            >
              {language === 'en' ? 'Forgot PIN?' : 'Kun manta PIN?'}
            </button>
          </div>
          <input
            id="admin-password"
            type="password"
            required
            maxLength={4}
            pattern="\d{4}"
            inputMode="numeric"
            placeholder="Enter 4-Digit PIN"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-100 focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 text-sm font-semibold tracking-widest text-center"
          />
        </div>

        {adminError && (
          <div id="admin-login-error" className="p-3 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 rounded-lg text-xs flex gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{adminError}</span>
          </div>
        )}

        <button
          id="admin-login-submit"
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm transition-colors cursor-pointer shadow-md"
        >
          {t('login')}
        </button>
      </form>
    </div>
  );

  const renderAdminWorkspace = () => (
    <div id="admin-workspace" className="space-y-8 animate-in fade-in duration-200">
                {/* Welcome Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-800 dark:text-teal-400 text-[10px] font-bold uppercase tracking-wider">
                      <Check className="w-3 h-3" />
                      {localDB.getCurrentUser()?.role === 'super_admin' ? 'Super Admin Access' : 'Editor Access'}
                    </span>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
                      {t('adminWelcome')}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Logged in as: <code>{localDB.getCurrentUser()?.email}</code>
                    </p>
                  </div>
                  <button
                    id="admin-logout-btn"
                    onClick={handleAdminLogout}
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t('logout')}
                  </button>
                </div>

                {/* Local Simulation persistent cache indicator banner */}
                <div className="p-4 bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/30 rounded-xl text-teal-800 dark:text-teal-300 text-xs flex justify-between items-center flex-wrap gap-2">
                  <div className="flex items-center gap-2 font-medium">
                    <Info className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span>{t('simulationBanner')}</span>
                  </div>
                  {isSupabaseConfigured && (
                    <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase">Supabase Connected</span>
                  )}
                </div>

                {/* Live Admin Dashboard Metrics Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    {
                      title: language === 'en' ? 'Health Articles' : 'Labaran Lafiya',
                      count: articles.length,
                      desc: language === 'en' ? 'Live on platform' : 'Suna aiki a shafin',
                      color: "from-teal-500 to-emerald-600 shadow-teal-100 dark:shadow-teal-950/20",
                      textColor: "text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border-teal-100/50",
                      icon: FileText
                    },
                    {
                      title: language === 'en' ? 'Hospitals Registry' : 'Rajistar Asibitoci',
                      count: hospitals.length,
                      desc: `${ZAMFARA_LGAS.length} LGAs Covered`,
                      color: "from-blue-500 to-cyan-600 shadow-blue-100 dark:shadow-blue-950/20",
                      textColor: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-100/50",
                      icon: Building2
                    },
                    {
                      title: language === 'en' ? 'Media Library' : 'Gidan Hotuna',
                      count: media.length,
                      desc: language === 'en' ? 'Simulated S3 files' : 'Fayilolin ajiya',
                      color: "from-indigo-500 to-purple-600 shadow-indigo-100 dark:shadow-indigo-950/20",
                      textColor: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-100/50",
                      icon: Image
                    },
                    {
                      title: language === 'en' ? 'Resources' : 'Littattafai',
                      count: resources.length,
                      desc: language === 'en' ? 'Action toolkits' : 'Littattafan bincike',
                      color: "from-amber-500 to-orange-600 shadow-amber-100 dark:shadow-amber-950/20",
                      textColor: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-100/50",
                      icon: BookOpen
                    },
                    {
                      title: language === 'en' ? 'Feedback Inbox' : 'Sakon Al\'umma',
                      count: localDB.getFeedback ? localDB.getFeedback().length : 0,
                      desc: `${(localDB.getFeedback ? localDB.getFeedback() : []).filter((f: any) => !f.resolved).length} Pending`,
                      color: "from-rose-500 to-pink-600 shadow-rose-100 dark:shadow-rose-950/20",
                      textColor: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-100/50",
                      icon: Heart
                    }
                  ].map((metric, index) => {
                    const IconComponent = metric.icon;
                    return (
                      <div
                        key={index}
                        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-[20px] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between group"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 truncate block">
                            {metric.title}
                          </span>
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${metric.textColor} flex-shrink-0 group-hover:scale-105 transition-transform duration-300`}>
                            <IconComponent className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-4 space-y-1">
                          <h3 className="text-2xl font-black text-slate-950 dark:text-slate-100 tracking-tight">
                            {metric.count}
                          </h3>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase">
                            {metric.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Sub-Tabs Selector */}
                <div className="flex border-b border-slate-200 overflow-x-auto">
                  {[
                    { id: 'articles', label: t('articlesTab'), icon: FileText },
                    { id: 'hospitals', label: t('hospitalsTab'), icon: Building2 },
                    { id: 'campaigns', label: language === 'en' ? 'Campaigns' : 'Yakin Neman Lafiya', icon: Calendar },
                    { id: 'firstaid', label: language === 'en' ? 'First Aid Guides' : 'Taimakon Gaggawa', icon: Activity },
                    { id: 'medicines', label: language === 'en' ? 'Medicine Library' : 'Gidan Magunguna', icon: BookOpen },
                    { id: 'media', label: language === 'en' ? 'Media Library' : 'Gidan Hotuna/Bidiyo', icon: Image },
                    { id: 'resources', label: language === 'en' ? 'Educational Resources' : 'Sashin Littattafai', icon: BookOpen },
                    { id: 'feedback', label: t('feedbackTab'), icon: Heart }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      id={`admin-tab-${tab.id}`}
                      onClick={() => {
                        setAdminTab(tab.id as any);
                        setIsAddingArticle(false);
                        setIsAddingHospital(false);
                        setIsAddingResource(false);
                        setEditingArticle(null);
                        setEditingHospital(null);
                        setEditingResource(null);
                      }}
                      className={`flex items-center gap-2 px-5 py-4 font-bold text-xs uppercase tracking-wider border-b-2 cursor-pointer transition-colors whitespace-nowrap ${
                        adminTab === tab.id
                          ? 'border-teal-600 text-teal-600'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* ADMIN TAB 1: ARTICLES CMS */}
                {adminTab === 'articles' && (
                  <div id="admin-articles-panel" className="space-y-6">
                    {/* Add Article Form Trigger */}
                    {!isAddingArticle && !editingArticle && (
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          {articles.length} Published Articles
                        </p>
                        <button
                          id="btn-trigger-add-article"
                          onClick={() => setIsAddingArticle(true)}
                          className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          {t('addArticleTitle')}
                        </button>
                      </div>
                    )}

                    {/* New/Edit Article Form */}
                    {(isAddingArticle || editingArticle) && (
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
                        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                          <div>
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                              <Sparkles className="w-5 h-5 text-teal-600" />
                              {editingArticle ? t('editArticleTitle') : t('addArticleTitle')}
                            </h3>
                            <p className="text-xs text-slate-500">
                              Configure comprehensive multimedia content, metadata, and specialized layouts.
                            </p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            (editingArticle ? editingArticle.status : articleForm.status) === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {(editingArticle ? editingArticle.status : articleForm.status)}
                          </span>
                        </div>
                        
                        <form onSubmit={handleSaveArticle} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* CATEGORY & AUTHOR & GENERAL CONFIGS */}
                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                                  Category / Rukun Labari
                                </label>
                                <select
                                  id="art-form-category"
                                  value={editingArticle ? editingArticle.category : articleForm.category}
                                  onChange={(e) => editingArticle 
                                    ? setEditingArticle({ ...editingArticle, category: e.target.value as any })
                                    : setArticleForm({ ...articleForm, category: e.target.value as any })
                                  }
                                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden transition-all"
                                >
                                  <option value="health_tips">{t('health_tips')}</option>
                                  <option value="disease_prevention">{t('disease_prevention')}</option>
                                  <option value="nutrition">{t('nutrition')}</option>
                                  <option value="exercise">{t('exercise')}</option>
                                  <option value="medicine">{t('medicine')}</option>
                                  <option value="first_aid">{t('first_aid')}</option>
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                  Author / Mawallafi
                                </label>
                                <input
                                  id="art-form-author"
                                  type="text"
                                  required
                                  placeholder="Zainab Muhammad"
                                  value={editingArticle ? (editingArticle.author ?? 'Zainab Muhammad') : articleForm.author}
                                  onChange={(e) => editingArticle 
                                    ? setEditingArticle({ ...editingArticle, author: e.target.value })
                                    : setArticleForm({ ...articleForm, author: e.target.value })
                                  }
                                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden transition-all"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">Reading Time</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 4 mins"
                                    value={editingArticle ? (editingArticle.reading_time ?? '3 mins') : articleForm.reading_time}
                                    onChange={(e) => editingArticle
                                      ? setEditingArticle({ ...editingArticle, reading_time: e.target.value })
                                      : setArticleForm({ ...articleForm, reading_time: e.target.value })
                                    }
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-hidden"
                                  />
                                </div>
                                <div>
                                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">Tags (Comma Sep)</label>
                                  <input
                                    type="text"
                                    placeholder="exercise, cardio, safety"
                                    value={editingArticle ? (editingArticle.tags?.join(', ') ?? '') : articleForm.tags.join(', ')}
                                    onChange={(e) => {
                                      const tagsArray = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                                      if (editingArticle) {
                                        setEditingArticle({ ...editingArticle, tags: tagsArray });
                                      } else {
                                        setArticleForm({ ...articleForm, tags: tagsArray });
                                      }
                                    }}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-hidden"
                                  />
                                </div>
                              </div>

                              <div className="flex gap-4 items-center p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editingArticle ? (editingArticle.is_featured ?? false) : articleForm.is_featured}
                                    onChange={(e) => editingArticle
                                      ? setEditingArticle({ ...editingArticle, is_featured: e.target.checked })
                                      : setArticleForm({ ...articleForm, is_featured: e.target.checked })
                                    }
                                    className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
                                  />
                                  <span>Featured / Shahararre</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={(editingArticle ? editingArticle.status : articleForm.status) === 'published'}
                                    onChange={(e) => {
                                      const newStatus = e.target.checked ? 'published' : 'draft';
                                      if (editingArticle) {
                                        setEditingArticle({ ...editingArticle, status: newStatus });
                                      } else {
                                        setArticleForm({ ...articleForm, status: newStatus });
                                      }
                                    }}
                                    className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
                                  />
                                  <span>Publish Immediately</span>
                                </label>
                              </div>
                            </div>

                            {/* FEATURED IMAGE & MULTIMEDIA DRAWER */}
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                                  <Image className="w-3.5 h-3.5 text-slate-400" />
                                  Featured Cover Image
                                </label>
                                
                                {((editingArticle ? editingArticle.featured_image : articleForm.featured_image) || '') ? (
                                  <div className="relative rounded-xl overflow-hidden aspect-video border border-slate-200 bg-slate-50 group">
                                    <img
                                      src={(editingArticle ? editingArticle.featured_image : articleForm.featured_image) || ''}
                                      alt="Featured cover preview"
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => editingArticle
                                        ? setEditingArticle({ ...editingArticle, featured_image: '' })
                                        : setArticleForm({ ...articleForm, featured_image: '' })
                                      }
                                      className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white transition-colors"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <div 
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      setIsDragging(false);
                                      if (e.dataTransfer.files?.[0]) {
                                        handleUploadFile(e.dataTransfer.files[0], (url) => {
                                          if (editingArticle) {
                                            setEditingArticle({ ...editingArticle, featured_image: url });
                                          } else {
                                            setArticleForm({ ...articleForm, featured_image: url });
                                          }
                                        });
                                      }
                                    }}
                                    className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                                      isDragging ? 'border-teal-500 bg-teal-50/50' : 'border-slate-200 hover:border-teal-400 hover:bg-slate-50/30'
                                    }`}
                                  >
                                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                                    <span className="text-xs font-bold text-slate-700">Drag or Click to Set Cover</span>
                                    <span className="text-[10px] text-slate-400 mt-0.5">Supports JPG, PNG (Max 50MB)</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                          handleUploadFile(e.target.files[0], (url) => {
                                            if (editingArticle) {
                                              setEditingArticle({ ...editingArticle, featured_image: url });
                                            } else {
                                              setArticleForm({ ...articleForm, featured_image: url });
                                            }
                                          });
                                        }
                                      }}
                                      className="hidden"
                                      id="cover-file-input"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => document.getElementById('cover-file-input')?.click()}
                                      className="mt-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-3 py-1.5 rounded-lg text-[10px] uppercase transition-colors"
                                    >
                                      Choose File
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* IMAGE GALLERY BUILDER (Multiple images list) */}
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                                  <Image className="w-3.5 h-3.5 text-slate-400" />
                                  Article Image Gallery (Multiple Gallery Uploads)
                                </label>
                                
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  {((editingArticle ? editingArticle.image_gallery : articleForm.image_gallery) || []).map((imgUrl, idx) => (
                                    <div key={idx} className="relative rounded-xl overflow-hidden aspect-video border border-slate-200 bg-slate-50 group">
                                      <img
                                        src={imgUrl}
                                        alt={`Gallery preview ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (editingArticle) {
                                            const currentGallery = editingArticle.image_gallery || [];
                                            const filtered = currentGallery.filter((_, i) => i !== idx);
                                            setEditingArticle({ ...editingArticle, image_gallery: filtered });
                                          } else {
                                            const filtered = articleForm.image_gallery.filter((_, i) => i !== idx);
                                            setArticleForm({ ...articleForm, image_gallery: filtered });
                                          }
                                        }}
                                        className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white transition-colors"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                  
                                  <div 
                                    onClick={() => document.getElementById('gallery-file-input')?.click()}
                                    className="border border-dashed border-slate-300 hover:border-teal-400 hover:bg-slate-50/50 rounded-xl aspect-video flex flex-col items-center justify-center text-center cursor-pointer p-2 transition-colors"
                                  >
                                    <Plus className="w-5 h-5 text-slate-400 mb-0.5" />
                                    <span className="text-[9px] font-bold text-slate-500">Add Image</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      multiple
                                      onChange={(e) => {
                                        if (e.target.files) {
                                          const fileList = Array.from(e.target.files) as File[];
                                          fileList.forEach((file: File) => {
                                            handleUploadFile(file, (url) => {
                                              if (editingArticle) {
                                                const currentGallery = editingArticle.image_gallery || [];
                                                setEditingArticle({ ...editingArticle, image_gallery: [...currentGallery, url] });
                                              } else {
                                                setArticleForm({ ...articleForm, image_gallery: [...articleForm.image_gallery, url] });
                                              }
                                            });
                                          });
                                        }
                                      }}
                                      className="hidden"
                                      id="gallery-file-input"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div className="space-y-1.5">
                                  <label className="block font-bold text-slate-700 uppercase tracking-wider">Video Support</label>
                                  <select
                                    value={editingArticle ? (editingArticle.video_type ?? 'none') : articleForm.video_type}
                                    onChange={(e) => {
                                      const val = e.target.value as any;
                                      if (editingArticle) {
                                        setEditingArticle({ ...editingArticle, video_type: val, video_url: '' });
                                      } else {
                                        setArticleForm({ ...articleForm, video_type: val, video_url: '' });
                                      }
                                    }}
                                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                                  >
                                    <option value="none">No Video</option>
                                    <option value="embed">Embed (YouTube/Link)</option>
                                    <option value="upload">Upload MP4 File</option>
                                  </select>
                                </div>

                                <div className="space-y-1.5">
                                  <label className="block font-bold text-slate-700 uppercase tracking-wider">
                                    {(editingArticle ? (editingArticle.video_type ?? 'none') : articleForm.video_type) === 'upload' 
                                      ? 'Upload Video / Path' 
                                      : 'Video Path / URL'}
                                  </label>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      placeholder={(editingArticle ? (editingArticle.video_type ?? 'none') : articleForm.video_type) === 'upload' ? 'Upload video file...' : 'YouTube URL or external link'}
                                      value={editingArticle ? (editingArticle.video_url ?? '') : articleForm.video_url}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({ ...editingArticle, video_url: val });
                                        } else {
                                          setArticleForm({ ...articleForm, video_url: val });
                                        }
                                      }}
                                      className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden text-xs"
                                    />
                                    {(editingArticle ? (editingArticle.video_type ?? 'none') : articleForm.video_type) === 'upload' && (
                                      <>
                                        <input
                                          type="file"
                                          accept="video/*"
                                          onChange={(e) => {
                                            if (e.target.files?.[0]) {
                                              handleUploadFile(e.target.files[0], (url) => {
                                                if (editingArticle) {
                                                  setEditingArticle({ ...editingArticle, video_url: url });
                                                } else {
                                                  setArticleForm({ ...articleForm, video_url: url });
                                                }
                                              });
                                            }
                                          }}
                                          className="hidden"
                                          id="video-file-upload-input"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => document.getElementById('video-file-upload-input')?.click()}
                                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-3 py-1.5 rounded-lg text-[10px] uppercase transition-colors shrink-0 flex items-center gap-1"
                                        >
                                          <Upload className="w-3.5 h-3.5" />
                                          <span>Upload</span>
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* ENGLISH TITLE */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">{t('articleEnTitle')}</label>
                              <input
                                id="art-form-title-en"
                                type="text"
                                required
                                value={editingArticle ? editingArticle.title_en : articleForm.title_en}
                                onChange={(e) => editingArticle 
                                  ? setEditingArticle({ ...editingArticle, title_en: e.target.value })
                                  : setArticleForm({ ...articleForm, title_en: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* HAUSA TITLE */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">{t('articleHaTitle')}</label>
                              <input
                                id="art-form-title-ha"
                                type="text"
                                required
                                value={editingArticle ? editingArticle.title_ha : articleForm.title_ha}
                                onChange={(e) => editingArticle 
                                  ? setEditingArticle({ ...editingArticle, title_ha: e.target.value })
                                  : setArticleForm({ ...articleForm, title_ha: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* ENGLISH RICH CONTENT PANEL */}
                            <div className="space-y-2 md:col-span-2">
                              <div className="flex justify-between items-center">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                                  {t('articleEnContent')}
                                </label>
                                <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
                                  {[
                                    { label: 'H1', syntax: '# $', placeholder: 'Heading 1' },
                                    { label: 'H2', syntax: '## $', placeholder: 'Heading 2' },
                                    { label: 'B', syntax: '**$**', placeholder: 'Bold' },
                                    { label: 'I', syntax: '*$*', placeholder: 'Italic' },
                                    { label: 'List', syntax: '- $', placeholder: 'List item' },
                                    { label: 'Quote', syntax: '> $', placeholder: 'Blockquote' },
                                    { label: 'Link', syntax: '[$](url)', placeholder: 'Link text' }
                                  ].map((b) => (
                                    <button
                                      key={b.label}
                                      type="button"
                                      onClick={() => insertMarkdown(true, b.syntax, b.placeholder)}
                                      className="px-2 py-1 text-[10px] font-bold bg-white hover:bg-slate-50 border border-slate-200 rounded shadow-xs cursor-pointer text-slate-700 transition-colors"
                                    >
                                      {b.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <textarea
                                id="art-form-content-en"
                                required
                                rows={8}
                                value={editingArticle ? (editingArticle.content_en ?? '') : articleForm.content_en}
                                onChange={(e) => editingArticle 
                                  ? setEditingArticle({ ...editingArticle, content_en: e.target.value })
                                  : setArticleForm({ ...articleForm, content_en: e.target.value })
                                }
                                className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono focus:ring-2 focus:ring-teal-500 focus:outline-hidden leading-relaxed"
                                placeholder="Write the English article in beautiful Markdown. You can use the toolbar helper buttons above."
                              />
                            </div>

                            {/* HAUSA RICH CONTENT PANEL */}
                            <div className="space-y-2 md:col-span-2">
                              <div className="flex justify-between items-center">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                                  {t('articleHaContent')}
                                </label>
                                <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
                                  {[
                                    { label: 'H1', syntax: '# $', placeholder: 'Heading 1' },
                                    { label: 'H2', syntax: '## $', placeholder: 'Heading 2' },
                                    { label: 'B', syntax: '**$**', placeholder: 'Bold' },
                                    { label: 'I', syntax: '*$*', placeholder: 'Italic' },
                                    { label: 'List', syntax: '- $', placeholder: 'List item' },
                                    { label: 'Quote', syntax: '> $', placeholder: 'Blockquote' },
                                    { label: 'Link', syntax: '[$](url)', placeholder: 'Link text' }
                                  ].map((b) => (
                                    <button
                                      key={b.label}
                                      type="button"
                                      onClick={() => insertMarkdown(false, b.syntax, b.placeholder)}
                                      className="px-2 py-1 text-[10px] font-bold bg-white hover:bg-slate-50 border border-slate-200 rounded shadow-xs cursor-pointer text-slate-700 transition-colors"
                                    >
                                      {b.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <textarea
                                id="art-form-content-ha"
                                required
                                rows={8}
                                value={editingArticle ? (editingArticle.content_ha ?? '') : articleForm.content_ha}
                                onChange={(e) => editingArticle 
                                  ? setEditingArticle({ ...editingArticle, content_ha: e.target.value })
                                  : setArticleForm({ ...articleForm, content_ha: e.target.value })
                                }
                                className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono focus:ring-2 focus:ring-teal-500 focus:outline-hidden leading-relaxed"
                                placeholder="Rubuta labarin a harshen Hausa cikin tsari mai kyau. Zaka iya amfani da maballan taimako na sama."
                              />
                            </div>

                            {/* SPECIALIZED EXERCISE DETAILS TEMPLATE */}
                            {(editingArticle ? editingArticle.category === 'exercise' : articleForm.category === 'exercise') && (
                              <div className="md:col-span-2 bg-teal-50/40 border border-teal-100 rounded-2xl p-4 space-y-4">
                                <h4 className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-teal-100/60 pb-2">
                                  <Dumbbell className="w-4 h-4" />
                                  Exercise Content Template / Bayanan Motsa Jiki
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Equipment / Kayan Aiki</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Yoga Mat, Kettlebell, None"
                                      value={editingArticle ? (editingArticle.exercise_details?.equipment ?? '') : articleForm.exercise_details.equipment}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            exercise_details: {
                                              ...editingArticle.exercise_details,
                                              equipment: val,
                                              duration: editingArticle.exercise_details?.duration ?? '',
                                              difficulty: editingArticle.exercise_details?.difficulty ?? 'easy',
                                              precautions: editingArticle.exercise_details?.precautions ?? '',
                                              instructions: editingArticle.exercise_details?.instructions ?? ''
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            exercise_details: { ...articleForm.exercise_details, equipment: val }
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Duration / Tsawon Lokaci</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. 15-20 mins"
                                      value={editingArticle ? (editingArticle.exercise_details?.duration ?? '') : articleForm.exercise_details.duration}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            exercise_details: {
                                              ...editingArticle.exercise_details,
                                              duration: val,
                                              equipment: editingArticle.exercise_details?.equipment ?? '',
                                              difficulty: editingArticle.exercise_details?.difficulty ?? 'easy',
                                              precautions: editingArticle.exercise_details?.precautions ?? '',
                                              instructions: editingArticle.exercise_details?.instructions ?? ''
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            exercise_details: { ...articleForm.exercise_details, duration: val }
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Difficulty / Matakin Wahala</label>
                                    <select
                                      value={editingArticle ? (editingArticle.exercise_details?.difficulty ?? 'easy') : articleForm.exercise_details.difficulty}
                                      onChange={(e) => {
                                        const val = e.target.value as any;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            exercise_details: {
                                              ...editingArticle.exercise_details,
                                              difficulty: val,
                                              equipment: editingArticle.exercise_details?.equipment ?? '',
                                              duration: editingArticle.exercise_details?.duration ?? '',
                                              precautions: editingArticle.exercise_details?.precautions ?? '',
                                              instructions: editingArticle.exercise_details?.instructions ?? ''
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            exercise_details: { ...articleForm.exercise_details, difficulty: val }
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    >
                                      <option value="easy">Easy / Mai Sauki</option>
                                      <option value="medium">Medium / Matsakaici</option>
                                      <option value="hard">Hard / Mai Wahala</option>
                                    </select>
                                  </div>
                                  <div className="md:col-span-3">
                                    <label className="block text-slate-600 font-semibold mb-1">Safety Precautions / Dokokin Tsaro (EN/HA)</label>
                                    <textarea
                                      rows={2}
                                      placeholder="e.g. Keep spine straight. Do not over-exert."
                                      value={editingArticle ? (editingArticle.exercise_details?.precautions ?? '') : articleForm.exercise_details.precautions}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            exercise_details: {
                                              ...editingArticle.exercise_details,
                                              precautions: val,
                                              equipment: editingArticle.exercise_details?.equipment ?? '',
                                              duration: editingArticle.exercise_details?.duration ?? '',
                                              difficulty: editingArticle.exercise_details?.difficulty ?? 'easy',
                                              instructions: editingArticle.exercise_details?.instructions ?? ''
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            exercise_details: { ...articleForm.exercise_details, precautions: val }
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-3">
                                    <label className="block text-slate-600 font-semibold mb-1">Step-by-Step Exercise Instructions / Umarnin Mataki-da-Mataki</label>
                                    <textarea
                                      rows={3}
                                      placeholder="e.g. 1. Stand shoulder-width apart... 2. Inhale as you lower your body..."
                                      value={editingArticle ? (editingArticle.exercise_details?.instructions ?? '') : articleForm.exercise_details.instructions}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            exercise_details: {
                                              ...editingArticle.exercise_details,
                                              instructions: val,
                                              equipment: editingArticle.exercise_details?.equipment ?? '',
                                              duration: editingArticle.exercise_details?.duration ?? '',
                                              difficulty: editingArticle.exercise_details?.difficulty ?? 'easy',
                                              precautions: editingArticle.exercise_details?.precautions ?? ''
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            exercise_details: { ...articleForm.exercise_details, instructions: val }
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-3">
                                    <label className="block text-slate-600 font-semibold mb-1">Health Benefits / Amfanin Motsa Jikin Ga Lafiya</label>
                                    <textarea
                                      rows={2}
                                      placeholder="e.g. Strengthens cardiac muscles, lowers blood pressure."
                                      value={editingArticle ? (editingArticle.exercise_details?.health_benefits ?? '') : articleForm.exercise_details.health_benefits}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            exercise_details: {
                                              ...editingArticle.exercise_details,
                                              health_benefits: val,
                                              equipment: editingArticle.exercise_details?.equipment ?? '',
                                              duration: editingArticle.exercise_details?.duration ?? '',
                                              difficulty: editingArticle.exercise_details?.difficulty ?? 'easy',
                                              precautions: editingArticle.exercise_details?.precautions ?? '',
                                              instructions: editingArticle.exercise_details?.instructions ?? ''
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            exercise_details: { ...articleForm.exercise_details, health_benefits: val }
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* SPECIALIZED MEDICINE DETAILS TEMPLATE */}
                            {(editingArticle ? editingArticle.category === 'medicine' : articleForm.category === 'medicine') && (
                              <div className="md:col-span-2 bg-teal-50/40 border border-teal-100 rounded-2xl p-4 space-y-4 text-left">
                                <h4 className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-teal-100/60 pb-2">
                                  <Activity className="w-4 h-4 text-teal-600" />
                                  Medicine Content Template / Bayanan Magani
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Medicine Generic Name</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Paracetamol (Acetaminophen)"
                                      value={editingArticle ? (editingArticle.medicine_details?.name ?? '') : (articleForm as any).medicine_details?.name ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            medicine_details: {
                                              ...(editingArticle.medicine_details || {}),
                                              name: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            medicine_details: { ...((articleForm as any).medicine_details || {}), name: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Primary Purpose / Amfani</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Pain relief, fever reduction"
                                      value={editingArticle ? (editingArticle.medicine_details?.purpose ?? '') : (articleForm as any).medicine_details?.purpose ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            medicine_details: {
                                              ...(editingArticle.medicine_details || {}),
                                              purpose: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            medicine_details: { ...((articleForm as any).medicine_details || {}), purpose: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <label className="block text-slate-600 font-semibold mb-1">Common Side Effects / Matsalolin da Maganin zai iya haifarwa</label>
                                    <textarea
                                      rows={2}
                                      placeholder="e.g. Nausea, dizziness, skin rashes"
                                      value={editingArticle ? (editingArticle.medicine_details?.side_effects ?? '') : (articleForm as any).medicine_details?.side_effects ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            medicine_details: {
                                              ...(editingArticle.medicine_details || {}),
                                              side_effects: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            medicine_details: { ...((articleForm as any).medicine_details || {}), side_effects: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <label className="block text-slate-600 font-semibold mb-1">Precautions & Dosage Notes / Dokokin Amfani</label>
                                    <textarea
                                      rows={2}
                                      placeholder="e.g. Do not exceed 4000mg per day. Do not take with alcohol."
                                      value={editingArticle ? (editingArticle.medicine_details?.precautions ?? '') : (articleForm as any).medicine_details?.precautions ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            medicine_details: {
                                              ...(editingArticle.medicine_details || {}),
                                              precautions: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            medicine_details: { ...((articleForm as any).medicine_details || {}), precautions: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Storage Instructions / Yadda Ake Ajiye Maganin</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Store below 30C, away from sunlight"
                                      value={editingArticle ? (editingArticle.medicine_details?.storage ?? '') : (articleForm as any).medicine_details?.storage ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            medicine_details: {
                                              ...(editingArticle.medicine_details || {}),
                                              storage: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            medicine_details: { ...((articleForm as any).medicine_details || {}), storage: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Disclaimer / Gargaɗi</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Always consult a healthcare professional before taking..."
                                      value={editingArticle ? (editingArticle.medicine_details?.disclaimer ?? '') : (articleForm as any).medicine_details?.disclaimer ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            medicine_details: {
                                              ...(editingArticle.medicine_details || {}),
                                              disclaimer: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            medicine_details: { ...((articleForm as any).medicine_details || {}), disclaimer: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* SPECIALIZED FIRST AID DETAILS TEMPLATE */}
                            {(editingArticle ? editingArticle.category === 'first_aid' : articleForm.category === 'first_aid') && (
                              <div className="md:col-span-2 bg-teal-50/40 border border-teal-100 rounded-2xl p-4 space-y-4 text-left">
                                <h4 className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-teal-100/60 pb-2">
                                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                                  First Aid Content Template / Taimakon Gaggawa
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Emergency Situation / Halin Gaggawa</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Active Bleeding, Snake Bite"
                                      value={editingArticle ? (editingArticle.first_aid_details?.situation ?? '') : (articleForm as any).first_aid_details?.situation ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            first_aid_details: {
                                              ...(editingArticle.first_aid_details || {}),
                                              situation: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            first_aid_details: { ...((articleForm as any).first_aid_details || {}), situation: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Critical Symptoms / Alamomi</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Rapid pulse, severe blood flow"
                                      value={editingArticle ? (editingArticle.first_aid_details?.symptoms ?? '') : (articleForm as any).first_aid_details?.symptoms ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            first_aid_details: {
                                              ...(editingArticle.first_aid_details || {}),
                                              symptoms: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            first_aid_details: { ...((articleForm as any).first_aid_details || {}), symptoms: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <label className="block text-slate-600 font-semibold mb-1">Immediate First Aid Steps / Matakan Taimakon Gaggawa</label>
                                    <textarea
                                      rows={3}
                                      placeholder="e.g. 1. Apply direct pressure... 2. Elevate the limb..."
                                      value={editingArticle ? (editingArticle.first_aid_details?.steps ?? '') : (articleForm as any).first_aid_details?.steps ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            first_aid_details: {
                                              ...(editingArticle.first_aid_details || {}),
                                              steps: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            first_aid_details: { ...((articleForm as any).first_aid_details || {}), steps: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <label className="block text-slate-600 font-semibold mb-1">What NOT To Do / Abubuwan da Kada a Yi</label>
                                    <textarea
                                      rows={2}
                                      placeholder="e.g. Do not apply tight tourniquets unless certified. Do not wash deep wounds."
                                      value={editingArticle ? (editingArticle.first_aid_details?.what_not_to_do ?? '') : (articleForm as any).first_aid_details?.what_not_to_do ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            first_aid_details: {
                                              ...(editingArticle.first_aid_details || {}),
                                              what_not_to_do: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            first_aid_details: { ...((articleForm as any).first_aid_details || {}), what_not_to_do: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <label className="block text-slate-600 font-semibold mb-1">When to Seek Medical Attention / Lokacin Ziyartar Asibiti</label>
                                    <textarea
                                      rows={2}
                                      placeholder="e.g. Seek help if bleeding does not stop after 15 minutes of direct pressure..."
                                      value={editingArticle ? (editingArticle.first_aid_details?.when_to_seek_medical ?? '') : (articleForm as any).first_aid_details?.when_to_seek_medical ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (editingArticle) {
                                          setEditingArticle({
                                            ...editingArticle,
                                            first_aid_details: {
                                              ...(editingArticle.first_aid_details || {}),
                                              when_to_seek_medical: val
                                            }
                                          });
                                        } else {
                                          setArticleForm({
                                            ...articleForm,
                                            first_aid_details: { ...((articleForm as any).first_aid_details || {}), when_to_seek_medical: val } as any
                                          });
                                        }
                                      }}
                                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* ATTACHMENTS & DOWNLOADS BUILDER */}
                            <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                                <Paperclip className="w-4 h-4 text-slate-500" />
                                Supporting Documents & Attachments (PDF, DOCX, ZIP etc.)
                              </h4>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <label className="block text-slate-600 font-bold text-[10px] uppercase">Upload Supporting Document</label>
                                  <div className="border border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-center bg-white hover:bg-slate-50/50 cursor-pointer">
                                    <File className="w-6 h-6 text-slate-400 mb-1" />
                                    <span className="text-xs font-semibold text-slate-700">Choose file to attach</span>
                                    <input
                                      type="file"
                                      onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                          handleUploadFile(e.target.files[0], (url, name, size, type) => {
                                            const newAttach = { name, size, type, url };
                                            if (editingArticle) {
                                              const currentAttach = editingArticle.attachments || [];
                                              setEditingArticle({ ...editingArticle, attachments: [...currentAttach, newAttach] });
                                            } else {
                                              setArticleForm({ ...articleForm, attachments: [...articleForm.attachments, newAttach] });
                                            }
                                          });
                                        }
                                      }}
                                      className="hidden"
                                      id="attachment-file-input"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => document.getElementById('attachment-file-input')?.click()}
                                      className="mt-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-3 py-1.5 rounded-lg text-[10px] uppercase transition-colors"
                                    >
                                      Select File
                                    </button>
                                  </div>
                                  
                                  {uploadProgress !== null && (
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-[10px] font-bold text-slate-500">
                                        <span>Uploading...</span>
                                        <span>{uploadProgress}%</span>
                                      </div>
                                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-teal-600 h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                                      </div>
                                    </div>
                                  )}
                                  {uploadError && <p className="text-[10px] text-red-500 font-bold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> {uploadError}</p>}
                                </div>

                                <div className="space-y-2">
                                  <label className="block text-slate-600 font-bold text-[10px] uppercase">Active Attachments List</label>
                                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                    {((editingArticle ? editingArticle.attachments : articleForm.attachments) || []).length > 0 ? (
                                      ((editingArticle ? editingArticle.attachments : articleForm.attachments) || []).map((att, i) => (
                                        <div key={i} className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 text-xs">
                                          <div className="flex items-center gap-2 truncate pr-2">
                                            <File className="w-4 h-4 text-teal-600 flex-shrink-0" />
                                            <div className="truncate">
                                              <p className="font-semibold truncate text-slate-800">{att.name}</p>
                                              <p className="text-[10px] text-slate-400">{(att.size / 1024 / 1024).toFixed(2)} MB</p>
                                            </div>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (editingArticle) {
                                                const filtered = (editingArticle.attachments || []).filter((_, idx) => idx !== i);
                                                setEditingArticle({ ...editingArticle, attachments: filtered });
                                              } else {
                                                const filtered = articleForm.attachments.filter((_, idx) => idx !== i);
                                                setArticleForm({ ...articleForm, attachments: filtered });
                                              }
                                            }}
                                            className="p-1 hover:bg-red-50 rounded text-red-500 transition-colors"
                                          >
                                            <X className="w-4 h-4" />
                                          </button>
                                        </div>
                                      ))
                                    ) : (
                                      <div className="p-4 bg-white border border-slate-200 border-dashed rounded-xl text-center text-[10px] font-bold text-slate-400">
                                        No files attached yet.
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                          </div>

                          <div className="flex gap-2 pt-4 border-t border-slate-100">
                            <button
                              id="art-form-save"
                              type="submit"
                              className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
                            >
                              {t('save')}
                            </button>
                            <button
                              id="art-form-cancel"
                              type="button"
                              onClick={() => {
                                setIsAddingArticle(false);
                                setEditingArticle(null);
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              {t('cancel')}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Published Articles List Table */}
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-xs text-slate-600">
                          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200 text-slate-500">
                            <tr>
                              <th className="px-6 py-4">Title (English / Hausa)</th>
                              <th className="px-6 py-4">Category</th>
                              <th className="px-6 py-4">Author</th>
                              <th className="px-6 py-4">Date Published</th>
                              <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {articles.map((art) => (
                              <tr key={art.id} id={`admin-art-row-${art.id}`} className="hover:bg-slate-50/75">
                                <td className="px-6 py-4 font-semibold text-slate-900">
                                  <p>{art.title_en}</p>
                                  <p className="text-[10px] text-slate-400 font-normal italic mt-0.5">{art.title_ha}</p>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold uppercase text-[9px]">
                                    {art.category}
                                  </span>
                                </td>
                                <td className="px-6 py-4 font-semibold text-slate-700">
                                  {art.author || "Zainab Muhammad"}
                                </td>
                                <td className="px-6 py-4 text-slate-400">
                                  {new Date(art.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right space-x-1">
                                  <button
                                    id={`btn-edit-art-${art.id}`}
                                    onClick={() => setEditingArticle(art)}
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-md transition-colors inline-block cursor-pointer"
                                    title={t('edit')}
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    id={`btn-delete-art-${art.id}`}
                                    onClick={() => handleDeleteArticle(art.id)}
                                    className="p-1.5 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-md transition-colors inline-block cursor-pointer"
                                    title={t('delete')}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ADMIN TAB 2: HOSPITALS CMS */}
                {adminTab === 'hospitals' && (
                  <div id="admin-hospitals-panel" className="space-y-6">
                    {/* Add Hospital Form Trigger */}
                    {!isAddingHospital && !editingHospital && (
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          {hospitals.length} Registered Facilities
                        </p>
                        <button
                          id="btn-trigger-add-hospital"
                          onClick={() => setIsAddingHospital(true)}
                          className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          {t('addHospitalTitle')}
                        </button>
                      </div>
                    )}

                    {/* New/Edit Hospital Form */}
                    {(isAddingHospital || editingHospital) && (
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                        <h3 className="text-lg font-bold text-slate-900">
                          {editingHospital ? t('editHospitalTitle') : t('addHospitalTitle')}
                        </h3>
                        
                        <form onSubmit={handleSaveHospital} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Hospital Name */}
                            <div className="space-y-1.5 md:col-span-2">
                              <label className="text-xs font-bold text-slate-600 uppercase">{t('hospitalName')}</label>
                              <input
                                id="hosp-form-name"
                                type="text"
                                required
                                value={editingHospital ? editingHospital.name : hospitalForm.name}
                                onChange={(e) => editingHospital 
                                  ? setEditingHospital({ ...editingHospital, name: e.target.value })
                                  : setHospitalForm({ ...hospitalForm, name: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* Location LGA / Address */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">LGA / Location Address</label>
                              <input
                                id="hosp-form-location"
                                type="text"
                                required
                                placeholder="e.g. Gusau LGA - bypass road"
                                value={editingHospital ? editingHospital.location : hospitalForm.location}
                                onChange={(e) => editingHospital 
                                  ? setEditingHospital({ ...editingHospital, location: e.target.value })
                                  : setHospitalForm({ ...hospitalForm, location: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* Contact Number */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">{t('hospitalContact')}</label>
                              <input
                                id="hosp-form-contact"
                                type="text"
                                required
                                placeholder="+234..."
                                value={editingHospital ? editingHospital.contact_number : hospitalForm.contact_number}
                                onChange={(e) => editingHospital 
                                  ? setEditingHospital({ ...editingHospital, contact_number: e.target.value })
                                  : setHospitalForm({ ...hospitalForm, contact_number: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* Services (comma separated) */}
                            <div className="space-y-1.5 md:col-span-2">
                              <label className="text-xs font-bold text-slate-600 uppercase">{t('hospitalServices')} (Comma Separated)</label>
                              <input
                                id="hosp-form-services"
                                type="text"
                                required
                                placeholder={t('servicesPlaceholder')}
                                value={editingHospital 
                                  ? (Array.isArray(editingHospital.services) ? editingHospital.services.join(', ') : editingHospital.services) 
                                  : hospitalForm.services
                                }
                                onChange={(e) => editingHospital 
                                  ? setEditingHospital({ ...editingHospital, services: e.target.value as any })
                                  : setHospitalForm({ ...hospitalForm, services: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* Latitude */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">{t('latitudeLabel')}</label>
                              <input
                                id="hosp-form-lat"
                                type="text"
                                value={editingHospital ? (editingHospital.latitude || '') : hospitalForm.latitude}
                                onChange={(e) => editingHospital 
                                  ? setEditingHospital({ ...editingHospital, latitude: e.target.value ? parseFloat(e.target.value) : null })
                                  : setHospitalForm({ ...hospitalForm, latitude: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                              />
                            </div>

                            {/* Longitude */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">{t('longitudeLabel')}</label>
                              <input
                                id="hosp-form-lon"
                                type="text"
                                value={editingHospital ? (editingHospital.longitude || '') : hospitalForm.longitude}
                                onChange={(e) => editingHospital 
                                  ? setEditingHospital({ ...editingHospital, longitude: e.target.value ? parseFloat(e.target.value) : null })
                                  : setHospitalForm({ ...hospitalForm, longitude: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                              />
                            </div>
                          </div>

                          <div className="flex gap-2 pt-2">
                            <button
                              id="hosp-form-save"
                              type="submit"
                              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-lg text-xs cursor-pointer"
                            >
                              {t('save')}
                            </button>
                            <button
                              id="hosp-form-cancel"
                              type="button"
                              onClick={() => {
                                setIsAddingHospital(false);
                                setEditingHospital(null);
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer"
                            >
                              {t('cancel')}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Registered Clinics list table */}
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-xs text-slate-600">
                          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200 text-slate-500">
                            <tr>
                              <th className="px-6 py-4">Facility Name</th>
                              <th className="px-6 py-4">Location (LGA)</th>
                              <th className="px-6 py-4">Contact</th>
                              <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {hospitals.map((hosp) => (
                              <tr key={hosp.id} id={`admin-hosp-row-${hosp.id}`} className="hover:bg-slate-50/75">
                                <td className="px-6 py-4 font-semibold text-slate-900">{hosp.name}</td>
                                <td className="px-6 py-4">{hosp.location}</td>
                                <td className="px-6 py-4 text-slate-500">{hosp.contact_number}</td>
                                <td className="px-6 py-4 text-right space-x-1">
                                  <button
                                    id={`btn-edit-hosp-${hosp.id}`}
                                    onClick={() => setEditingHospital(hosp)}
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-md transition-colors inline-block cursor-pointer"
                                    title={t('edit')}
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    id={`btn-delete-hosp-${hosp.id}`}
                                    onClick={() => handleDeleteHospital(hosp.id)}
                                    className="p-1.5 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-md transition-colors inline-block cursor-pointer"
                                    title={t('delete')}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ADMIN TAB 3: COMMUNITY FEEDBACK VIEW */}
                {adminTab === 'feedback' && (
                  <div id="admin-feedback-panel" className="space-y-6">
                    <div className="flex justify-between items-center">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {feedbacks.length} Registered Reports
                      </p>
                    </div>

                    {feedbacks.length > 0 ? (
                      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs text-slate-600">
                            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200 text-slate-500">
                              <tr>
                                <th className="px-6 py-4">Sender Profile</th>
                                <th className="px-6 py-4">Message / Query</th>
                                <th className="px-6 py-4">Date Submitted</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {feedbacks.map((fb) => (
                                <tr key={fb.id} id={`admin-fb-row-${fb.id}`} className="hover:bg-slate-50/75">
                                  <td className="px-6 py-4">
                                    <p className="font-semibold text-slate-900">{fb.user_name}</p>
                                    <p className="text-[10px] text-slate-400 font-normal">{fb.email}</p>
                                  </td>
                                  <td className="px-6 py-4 max-w-sm whitespace-normal leading-relaxed text-slate-700">
                                    {fb.message}
                                  </td>
                                  <td className="px-6 py-4 text-slate-400">
                                    {new Date(fb.created_at || Date.now()).toLocaleDateString()}
                                  </td>
                                  <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase ${
                                      fb.is_resolved
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                                        : 'bg-amber-50 text-amber-800 border border-amber-100'
                                    }`}>
                                      {fb.is_resolved ? t('resolved') : t('unresolved')}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <button
                                      id={`btn-toggle-fb-${fb.id}`}
                                      onClick={() => handleToggleFeedback(fb.id)}
                                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase border cursor-pointer transition-colors ${
                                        fb.is_resolved
                                          ? 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                          : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                                      }`}
                                    >
                                      {fb.is_resolved 
                                        ? (language === 'en' ? 'Re-open' : 'Sake budewa') 
                                        : t('markResolved')
                                      }
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
                        <Heart className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                        <h4 className="text-sm font-bold text-slate-700">No Feedback Logged Yet</h4>
                        <p className="text-xs text-slate-400">All submissions will reflect here in real-time.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* ADMIN TAB 4: CENTRAL MEDIA LIBRARY */}
                {adminTab === 'media' && (
                  <div id="admin-media-panel" className="space-y-6">
                    <MediaLibrary />
                  </div>
                )}

                {/* ADMIN TAB: CAMPAIGNS CRUD */}
                {adminTab === 'campaigns' && (
                  <div id="admin-campaigns-panel" className="space-y-6">
                    <CampaignsView language={language} isAdminMode={true} />
                  </div>
                )}

                {/* ADMIN TAB: FIRST AID CRUD */}
                {adminTab === 'firstaid' && (
                  <div id="admin-firstaid-panel" className="space-y-6">
                    <FirstAidView language={language} isAdminMode={true} />
                  </div>
                )}

                {/* ADMIN TAB: MEDICINES CRUD */}
                {adminTab === 'medicines' && (
                  <div id="admin-medicines-panel" className="space-y-6">
                    <MedicinesView language={language} isAdminMode={true} />
                  </div>
                )}

                {/* ADMIN TAB 5: EDUCATIONAL RESOURCES MANAGER */}
                {adminTab === 'resources' && (
                  <div id="admin-resources-panel" className="space-y-6">
                    {/* Header bar and add trigger button */}
                    {!isAddingResource && !editingResource && (
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 uppercase tracking-wider">
                            Educational Resources CMS
                          </h3>
                          <p className="text-xs text-slate-500">
                            Manage PDF brochures, research papers, booklets, and regional health guides.
                          </p>
                        </div>
                        <button
                          id="btn-trigger-add-resource"
                          onClick={() => {
                            setResourceForm({
                              title_en: '',
                              title_ha: '',
                              description_en: '',
                              description_ha: '',
                              file_name: '',
                              file_size: 0,
                              file_type: 'pdf',
                              file_url: '',
                              category: 'brochures'
                            });
                            setIsAddingResource(true);
                          }}
                          className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          Add Public Resource
                        </button>
                      </div>
                    )}

                    {/* Create / Edit Form Interface */}
                    {(isAddingResource || editingResource) && (
                      <div id="resource-editor-container" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 animate-in fade-in duration-200">
                        <div className="border-b border-slate-100 pb-3">
                          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                            {editingResource ? 'Edit Public Resource' : 'Publish New Resource'}
                          </h3>
                          <p className="text-[10px] text-slate-400">Fill in localized metadata and upload a document to publish.</p>
                        </div>

                        <form onSubmit={handleSaveResource} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Title English */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">Resource Title (English)</label>
                              <input
                                id="res-form-title-en"
                                type="text"
                                required
                                value={editingResource ? (editingResource.title_en || '') : resourceForm.title_en}
                                onChange={(e) => editingResource
                                  ? setEditingResource({ ...editingResource, title_en: e.target.value })
                                  : setResourceForm({ ...resourceForm, title_en: e.target.value })
                                }
                                placeholder="e.g. Infant Nutrition in Gusau"
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:bg-white text-slate-900"
                              />
                            </div>

                            {/* Title Hausa */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">Suna / Title (Hausa)</label>
                              <input
                                id="res-form-title-ha"
                                type="text"
                                required
                                value={editingResource ? (editingResource.title_ha || '') : resourceForm.title_ha}
                                onChange={(e) => editingResource
                                  ? setEditingResource({ ...editingResource, title_ha: e.target.value })
                                  : setResourceForm({ ...resourceForm, title_ha: e.target.value })
                                }
                                placeholder="misali: Abincin Jiri na Gusau"
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:bg-white text-slate-900"
                              />
                            </div>

                            {/* Description English */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">Brief Description (English)</label>
                              <textarea
                                id="res-form-desc-en"
                                rows={2}
                                required
                                value={editingResource ? (editingResource.description_en || '') : resourceForm.description_en}
                                onChange={(e) => editingResource
                                  ? setEditingResource({ ...editingResource, description_en: e.target.value })
                                  : setResourceForm({ ...resourceForm, description_en: e.target.value })
                                }
                                placeholder="Provide context regarding this file..."
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:bg-white text-slate-900"
                              />
                            </div>

                            {/* Description Hausa */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">Bayani a Takaice (Hausa)</label>
                              <textarea
                                id="res-form-desc-ha"
                                rows={2}
                                required
                                value={editingResource ? (editingResource.description_ha || '') : resourceForm.description_ha}
                                onChange={(e) => editingResource
                                  ? setEditingResource({ ...editingResource, description_ha: e.target.value })
                                  : setResourceForm({ ...resourceForm, description_ha: e.target.value })
                                }
                                placeholder="Bayyana amfanin wannan takarda..."
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:bg-white text-slate-900"
                              />
                            </div>

                            {/* Category selector */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">Resource Category</label>
                              <select
                                id="res-form-category"
                                value={editingResource ? (editingResource.category || 'brochures') : resourceForm.category}
                                onChange={(e) => editingResource
                                  ? setEditingResource({ ...editingResource, category: e.target.value as any })
                                  : setResourceForm({ ...resourceForm, category: e.target.value as any })
                                }
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:bg-white text-slate-900"
                              >
                                <option value="brochures">Brochure / Flyer</option>
                                <option value="research">Research / Publications</option>
                                <option value="toolkits">Action Toolkit</option>
                              </select>
                            </div>

                            {/* File URL / Custom Attachment Integration */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 uppercase">Document Attachment Link (PDF / ZIP / Word)</label>
                              <div className="flex gap-2">
                                <input
                                  id="res-form-url"
                                  type="text"
                                  required
                                  value={editingResource ? (editingResource.file_url || '') : resourceForm.file_url}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (editingResource) {
                                      setEditingResource({ ...editingResource, file_url: val });
                                    } else {
                                      setResourceForm({ ...resourceForm, file_url: val });
                                    }
                                  }}
                                  placeholder="Paste URL or upload a file below"
                                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:bg-white text-slate-900"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Direct Form File Uploader Attachment Card */}
                          <div className="border border-slate-200 bg-slate-50 rounded-2xl p-4 space-y-4">
                            <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
                              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                                Direct Upload and Autofill Attachment
                              </span>
                              {(editingResource?.file_name || resourceForm.file_name) && (
                                <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 uppercase">
                                  File Attached
                                </span>
                              )}
                            </div>

                            <div className="flex flex-col sm:flex-row items-center gap-4">
                              <div className="relative overflow-hidden bg-white border border-slate-200 hover:border-teal-500 rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs flex-shrink-0">
                                <Upload className="w-4 h-4 text-slate-500" />
                                <span className="text-[11px] font-bold text-slate-700">Choose Resource File</span>
                                <input
                                  type="file"
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleUploadFile(file, (url, name, size, type) => {
                                        const cleanExt = name.split('.').pop()?.toLowerCase() || 'pdf';
                                        if (editingResource) {
                                          setEditingResource({
                                            ...editingResource,
                                            file_url: url,
                                            file_name: name,
                                            file_size: size,
                                            file_type: cleanExt
                                          });
                                        } else {
                                          setResourceForm({
                                            ...resourceForm,
                                            file_url: url,
                                            file_name: name,
                                            file_size: size,
                                            file_type: cleanExt
                                          });
                                        }
                                      });
                                    }
                                  }}
                                />
                              </div>

                              <div className="text-left text-[11px]">
                                {(editingResource?.file_name || resourceForm.file_name) ? (
                                  <div className="space-y-0.5 text-slate-700">
                                    <p className="font-extrabold text-slate-900 truncate max-w-sm">
                                      File Attached: <code>{editingResource?.file_name || resourceForm.file_name}</code>
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-mono">
                                      Type: <span className="uppercase">{editingResource?.file_type || resourceForm.file_type}</span> | Size: {(((editingResource?.file_size || resourceForm.file_size) || 0) / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                  </div>
                                ) : (
                                  <p className="text-slate-400 italic">No document file uploaded. Click the button to select or drag any file.</p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Submit Actions */}
                          <div className="flex gap-2 pt-2">
                            <button
                              id="res-form-save"
                              type="submit"
                              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-5 py-2.5 rounded-lg text-xs cursor-pointer shadow-xs"
                            >
                              Save Resource
                            </button>
                            <button
                              id="res-form-cancel"
                              type="button"
                              onClick={() => {
                                setIsAddingResource(false);
                                setEditingResource(null);
                              }}
                              className="bg-slate-150 hover:bg-slate-200 text-slate-700 font-bold px-5 py-2.5 rounded-lg text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Resources List Grid Table */}
                    {!isAddingResource && !editingResource && (
                      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs text-slate-600">
                            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200 text-slate-500">
                              <tr>
                                <th className="px-6 py-4">Resource Title</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Attached File</th>
                                <th className="px-6 py-4">Size</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {resources.map((res) => (
                                <tr key={res.id} id={`admin-res-row-${res.id}`} className="hover:bg-slate-50/75">
                                  <td className="px-6 py-4">
                                    <p className="font-extrabold text-slate-900">{res.title_en}</p>
                                    <p className="text-[10px] text-slate-400 font-semibold">{res.title_ha}</p>
                                  </td>
                                  <td className="px-6 py-4 uppercase">
                                    <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-600">
                                      {res.category}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <span className="font-mono text-[10px] text-teal-600 font-semibold truncate max-w-xs block">
                                      {res.file_name || 'custom-link'}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 font-mono text-[10px] text-slate-400">
                                    {(res.file_size / 1024 / 1024).toFixed(2)} MB
                                  </td>
                                  <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                                    <button
                                      id={`btn-edit-res-${res.id}`}
                                      onClick={() => setEditingResource(res)}
                                      className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-md transition-colors inline-block cursor-pointer"
                                      title="Edit Resource"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      id={`btn-delete-res-${res.id}`}
                                      onClick={() => handleDeleteResource(res.id)}
                                      className="p-1.5 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-md transition-colors inline-block cursor-pointer"
                                      title="Delete Resource"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                              {resources.length === 0 && (
                                <tr>
                                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">
                                    No public educational resources configured. Add some to make them available in the public library!
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
  );

  return (
    <>
      <ScrollManager
        activeView={view}
        scrollContainerRef={mainScrollRef}
        isLoading={isViewLoading}
      />
      <Routes>
      {/* 1. Dedicated Admin Login Page */}
      <Route
        path="/admin"
        element={
          isAdminLoggedIn ? (
            <Navigate to="/admin/dashboard" replace />
          ) : (
            <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex flex-col justify-between p-4 md:p-8 font-sans transition-colors duration-300">
              <header className="max-w-7xl mx-auto w-full flex justify-between items-center py-4 px-2">
                <Link to="/" className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/10 group-hover:scale-105 transition-transform">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h1 className="text-base font-black tracking-tight text-white font-display flex items-center gap-1 leading-none">
                      <span>HealthyLife</span>
                      <span className="text-teal-400 font-medium">Zamfara</span>
                    </h1>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 block mt-0.5">
                      Administrator Access
                    </span>
                  </div>
                </Link>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700">
                    <button
                      onClick={() => setLanguage('en')}
                      className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${language === 'en' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => setLanguage('ha')}
                      className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${language === 'ha' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      HA
                    </button>
                  </div>

                  <Link
                    to="/"
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Public Website</span>
                  </Link>
                </div>
              </header>

              <main className="my-auto py-8">
                {renderAdminLoginBox()}
              </main>

              <footer className="text-center py-4 text-xs text-slate-500">
                <p>© {new Date().getFullYear()} HealthyLife Zamfara State Public Health Authority. Restricted Access.</p>
              </footer>
            </div>
          )
        }
      />

      {/* 2. Dedicated Admin Dashboard Page (Protected) */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute isAuthenticated={isAdminLoggedIn}>
            <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 flex flex-col font-sans transition-colors duration-300">
              <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs px-4 md:px-8 py-3.5">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-sm md:text-base font-black text-slate-900 dark:text-white font-display leading-tight flex items-center gap-2">
                        <span>HealthyLife Admin Workspace</span>
                        <span className="px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-800 dark:text-teal-400 text-[10px] font-extrabold uppercase tracking-wider">
                          {localDB.getCurrentUser()?.role === 'super_admin' ? 'Super Admin' : 'Editor'}
                        </span>
                      </h1>
                      <p className="text-[11px] text-slate-500">Zamfara State Health Portal Content Management</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      id="admin-theme-toggle"
                      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                      className="p-2 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer flex items-center justify-center"
                      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                    >
                      {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
                    </button>

                    <Link
                      to="/"
                      className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">View Public Site</span>
                    </Link>

                    <button
                      id="admin-logout-btn"
                      onClick={handleAdminLogout}
                      className="bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-700 dark:text-red-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors border border-red-200 dark:border-red-900/50"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </div>
              </header>

              <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {renderAdminWorkspace()}
              </main>
            </div>
          </ProtectedRoute>
        }
      />

      {/* 3. Public Website Route */}
      <Route
        path="/*"
        element={
          <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 flex flex-col font-sans transition-colors duration-300">
            {/* 1. Header Navigation */}
            <header id="hlz-header" className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 backdrop-blur-md ${
              scrolled
                ? 'bg-white/90 dark:bg-slate-950/90 shadow-md border-b border-slate-200/50 dark:border-slate-800/60'
                : 'bg-white dark:bg-slate-900 border-b border-slate-150 dark:border-slate-800/80'
            }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex justify-between items-center gap-4 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}>
            {/* Logo Brand */}
            <div 
              id="brand-logo" 
              className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink-0" 
              onClick={() => { setView('home'); setIsMobileMenuOpen(false); setOpenNavDropdown(null); }}
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/10 group-hover:scale-105 transition-transform duration-300 flex-shrink-0">
                <Activity className="w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 animate-pulse" />
              </div>
              <div className="text-left">
                <h1 className="text-sm sm:text-lg font-black tracking-tight text-slate-900 dark:text-slate-100 font-display flex items-center gap-1 leading-none whitespace-nowrap">
                  <span>HealthyLife</span>
                  <span className="text-teal-600 dark:text-teal-400 font-medium">Zamfara</span>
                </h1>
                <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5 hidden xs:block whitespace-nowrap">
                  {t('appSubtitle')}
                </p>
              </div>
            </div>

            {/* Desktop Navigation Link Tabs */}
            <nav
              id="desktop-nav"
              ref={desktopNavRef}
              className="hidden lg:flex items-center gap-2 xl:gap-4"
            >
              {/* Top-level: Home */}
              <button
                id="nav-tab-home"
                onClick={() => {
                  setView('home');
                  setOpenNavDropdown(null);
                }}
                className={`relative px-2.5 py-2 whitespace-nowrap text-xs xl:text-sm font-bold tracking-wide transition-colors duration-200 cursor-pointer ${
                  view === 'home'
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span>{t('home')}</span>
                {view === 'home' && (
                  <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                )}
              </button>

              {/* Dropdown: Care & Guidance */}
              {(() => {
                const careItems = [
                  { name: language === 'en' ? 'AI Assistant' : 'Mataimaki AI', id: 'ai-assistant' as const },
                  { name: t('articles'), id: 'articles' as const },
                  { name: language === 'en' ? 'First Aid' : 'Taimakon Gaggawa', id: 'firstaid' as const },
                  { name: language === 'en' ? 'Medicines' : 'Magunguna', id: 'medicines' as const },
                  { name: t('resources'), id: 'resources' as const }
                ];
                const isCareActive = careItems.some((item) => item.id === view);
                const isCareOpen = openNavDropdown === 'care';

                return (
                  <div className="relative">
                    <button
                      id="nav-dropdown-care"
                      type="button"
                      aria-expanded={isCareOpen}
                      onClick={() => setOpenNavDropdown(isCareOpen ? null : 'care')}
                      className={`relative px-2.5 py-2 whitespace-nowrap text-xs xl:text-sm font-bold tracking-wide transition-colors duration-200 cursor-pointer inline-flex items-center gap-1 ${
                        isCareActive || isCareOpen
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      <span>{language === 'en' ? 'Care & Guidance' : 'Kulawa da Shawara'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isCareOpen ? 'rotate-180' : ''}`} />
                      {isCareActive && (
                        <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                      )}
                    </button>

                    {isCareOpen && (
                      <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl py-2 z-50">
                        {careItems.map((item) => {
                          const itemActive = view === item.id;
                          return (
                            <button
                              key={item.id}
                              id={`nav-tab-${item.id}`}
                              type="button"
                              onClick={() => {
                                setView(item.id);
                                setOpenNavDropdown(null);
                              }}
                              className={`w-full text-left px-4 py-2.5 text-xs xl:text-sm font-semibold transition-colors flex items-center justify-between cursor-pointer ${
                                itemActive
                                  ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 font-bold'
                                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <span>{item.name}</span>
                              {itemActive && <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Dropdown: Find Care */}
              {(() => {
                const findItems = [
                  { name: t('hospitals'), id: 'hospitals' as const },
                  { name: language === 'en' ? 'Campaigns' : 'Yakin Neman Lafiya', id: 'campaigns' as const },
                  { name: t('bmi'), id: 'bmi' as const }
                ];
                const isFindActive = findItems.some((item) => item.id === view);
                const isFindOpen = openNavDropdown === 'find';

                return (
                  <div className="relative">
                    <button
                      id="nav-dropdown-find"
                      type="button"
                      aria-expanded={isFindOpen}
                      onClick={() => setOpenNavDropdown(isFindOpen ? null : 'find')}
                      className={`relative px-2.5 py-2 whitespace-nowrap text-xs xl:text-sm font-bold tracking-wide transition-colors duration-200 cursor-pointer inline-flex items-center gap-1 ${
                        isFindActive || isFindOpen
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      <span>{language === 'en' ? 'Find Care' : 'Neman Kulawa'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isFindOpen ? 'rotate-180' : ''}`} />
                      {isFindActive && (
                        <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                      )}
                    </button>

                    {isFindOpen && (
                      <div className="absolute left-0 mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl py-2 z-50">
                        {findItems.map((item) => {
                          const itemActive = view === item.id;
                          return (
                            <button
                              key={item.id}
                              id={`nav-tab-${item.id}`}
                              type="button"
                              onClick={() => {
                                setView(item.id);
                                setOpenNavDropdown(null);
                              }}
                              className={`w-full text-left px-4 py-2.5 text-xs xl:text-sm font-semibold transition-colors flex items-center justify-between cursor-pointer ${
                                itemActive
                                  ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 font-bold'
                                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <span>{item.name}</span>
                              {itemActive && <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Top-level: TUNANI */}
              <button
                id="nav-tab-tunani"
                onClick={() => {
                  setView('tunani');
                  setOpenNavDropdown(null);
                }}
                className={`relative px-2.5 py-2 whitespace-nowrap text-xs xl:text-sm font-bold tracking-wide transition-colors duration-200 cursor-pointer ${
                  view === 'tunani'
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span>TUNANI</span>
                {view === 'tunani' && (
                  <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                )}
              </button>

              {/* Top-level: ZUMUNCI */}
              <button
                id="nav-tab-zumunci"
                onClick={() => {
                  setView('zumunci');
                  setOpenNavDropdown(null);
                }}
                className={`relative px-2.5 py-2 whitespace-nowrap text-xs xl:text-sm font-bold tracking-wide transition-colors duration-200 cursor-pointer ${
                  view === 'zumunci'
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span>ZUMUNCI</span>
                {view === 'zumunci' && (
                  <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                )}
              </button>
            </nav>

            {/* Desktop Settings / Lang / Quick Action */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              {/* Language Selector */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200/60 dark:border-slate-800/60">
                <button
                  id="lang-btn-en"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-md text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    language === 'en'
                      ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  EN
                </button>
                <button
                  id="lang-btn-ha"
                  onClick={() => setLanguage('ha')}
                  className={`px-3 py-1 rounded-md text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    language === 'ha'
                      ? 'bg-teal-600 dark:bg-teal-500 text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  HA
                </button>
              </div>

              {/* Dark Mode Toggle */}
              <button
                id="header-theme-toggle"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 cursor-pointer flex items-center justify-center shadow-xs"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4 text-slate-700 transition-transform duration-300 hover:rotate-12" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
                )}
              </button>

              {/* Emergency Hotline Quick Button */}
              <button
                id="header-emergency-btn"
                onClick={() => {
                  setView('emergency');
                  setOpenNavDropdown(null);
                }}
                className="bg-red-500 hover:bg-red-600 text-white text-xs font-extrabold uppercase tracking-wider px-4 py-2.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shadow-sm shadow-red-500/15 hover:shadow-red-500/25 transition-all cursor-pointer hover:translate-y-[-0.5px]"
              >
                <PhoneCall className="w-3.5 h-3.5 animate-bounce" />
                {language === 'en' ? 'Emergency' : 'Gaggawa'}
              </button>
            </div>

            {/* Mobile Menu Icon */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                id="mobile-menu-trigger"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center border border-teal-500/10 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                aria-label="Toggle mobile menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6 stroke-[2.5]" /> : <Menu className="w-6 h-6 stroke-[2.5]" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {isMobileMenuOpen && (
          <div id="mobile-menu-drawer" className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl animate-in fade-in slide-in-from-top-4 duration-200 max-h-[calc(100vh-5rem)] overflow-y-auto">
            <div className="px-4 pt-3 pb-6 space-y-4">
              {/* Quick Preferences at top of mobile drawer */}
              <div className="grid grid-cols-2 gap-2.5 pb-3.5 border-b border-slate-100 dark:border-slate-800/80">
                {/* Mobile Drawer Language Selector */}
                <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
                  <button
                    onClick={() => setLanguage('en')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer text-center ${
                      language === 'en'
                        ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-455'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => setLanguage('ha')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer text-center ${
                      language === 'ha'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-455'
                    }`}
                  >
                    HA
                  </button>
                </div>

                {/* Mobile Drawer Dark Mode Toggle */}
                <button
                  onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                  className="flex items-center justify-center gap-2 py-2 bg-slate-100 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  {theme === 'light' ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-slate-700" />
                      <span>Dark Mode</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>Light Mode</span>
                    </>
                  )}
                </button>
              </div>

              {/* Navigation links */}
              <div className="space-y-1">
                {[
                  { name: t('home'), id: 'home' },
                  { name: language === 'en' ? 'AI Assistant' : 'Mataimaki AI', id: 'ai-assistant' },
                  { name: t('articles'), id: 'articles' },
                  { name: t('hospitals'), id: 'hospitals' },
                  { name: language === 'en' ? 'Campaigns' : 'Yakin Neman Lafiya', id: 'campaigns' },
                  { name: language === 'en' ? 'First Aid' : 'Taimakon Gaggawa', id: 'firstaid' },
                  { name: language === 'en' ? 'Medicines' : 'Magunguna', id: 'medicines' },
                  { name: t('resources'), id: 'resources' },
                  { name: t('bmi'), id: 'bmi' },
                  { name: 'TUNANI', id: 'tunani' },
                  { name: 'ZUMUNCI', id: 'zumunci' },
                  { name: t('emergency'), id: 'emergency' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    id={`mobile-nav-${tab.id}`}
                    onClick={() => {
                      setView(tab.id as any);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                      view === tab.id
                        ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border-l-4 border-teal-600 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    {tab.name}
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                <button
                  id="mobile-emergency-quick"
                  onClick={() => {
                    setView('emergency');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex-1 bg-red-500 text-white text-center font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-md shadow-red-500/10 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 animate-bounce" />
                  {language === 'en' ? 'Dial Emergency' : 'Kira Gaggawa'}
                </button>
                <button
                  id="mobile-feedback-quick"
                  onClick={() => {
                    setView('feedback');
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {language === 'en' ? 'Contact' : 'Aika Shafi'}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* 2. Main Content Body Area */}
      <main ref={mainScrollRef} className="flex-1 overflow-x-hidden pt-20">
        <AnimatePresence mode="wait">
          {isViewLoading ? (
            <motion.div
              key="view-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <ViewSkeleton type={view} />
            </motion.div>
          ) : (
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
        
        {/* VIEW A: HOMEPAGE */}
        {view === 'home' && (
          <Homepage
            language={language}
            setView={setView}
            articles={articles}
            hospitals={hospitals}
            t={t}
            getArticleImage={getArticleImage}
            getHospitalImage={getHospitalImage}
            setSelectedCategory={setSelectedCategory}
            setHospitalSearch={setHospitalSearch}
            setActiveArticleModal={setActiveArticleModal}
          />
        )}

        {/* VIEW B: ARTICLES / HEALTH LIBRARY */}
        {view === 'articles' && (
          <div id="view-articles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
            
            {/* Header Title */}
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 font-display">
                {language === 'en' ? 'Verified Public Health Library' : 'Kundin Ilimin Lafiyar Al\'umma'}
              </h2>
              <p className="text-slate-500 text-sm md:text-base">
                {language === 'en'
                  ? 'Access localized wellness tips, disease prevention guides, and nutritional advisory written in English and Hausa.'
                  : 'Nemi shawarwarin lafiya na yau da kullum, rigakafin cututtuka, da tsarin cin abinci mai gina jiki na gida.'}
              </p>
            </div>

            {/* Search and Filters Controls */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Search Box */}
              <div className="md:col-span-6 relative">
                <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  id="article-search-input"
                  type="text"
                  placeholder={t('searchArticles')}
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-teal-500 text-sm font-semibold"
                />
                {articleSearch && (
                  <button 
                    onClick={() => setArticleSearch('')}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Category Filter Pills (rendered inline responsive) */}
              <div className="md:col-span-6 flex flex-wrap gap-2">
                {[
                  { name: t('allCategories'), value: 'all' },
                  { name: t('health_tips'), value: 'health_tips' },
                  { name: t('disease_prevention'), value: 'disease_prevention' },
                  { name: t('nutrition'), value: 'nutrition' },
                  { name: t('exercise'), value: 'exercise' },
                  { name: t('medicine'), value: 'medicine' },
                  { name: t('first_aid'), value: 'first_aid' }
                ].map((cat) => (
                  <button
                    key={cat.value}
                    id={`art-cat-btn-${cat.value}`}
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border cursor-pointer transition-all duration-200 ${
                      selectedCategory === cat.value
                        ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Articles List Grid */}
            {isSearching ? (
              <ViewSkeleton type="articles" />
            ) : filteredArticles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 max-w-7xl mx-auto">
                {filteredArticles.map((article) => {
                  const readTime = Math.max(3, Math.ceil((article.content_en || '').split(' ').length / 150));
                  return (
                    <article
                      key={article.id}
                      id={`article-card-${article.id}`}
                      onClick={() => setActiveArticleModal(article)}
                      className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_24px_50px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_24px_50px_rgba(0,0,0,0.3)] transition-all duration-300 cursor-pointer group hover:-translate-y-2 hover:scale-[1.01] h-full"
                    >
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950">
                          <img
                            src={getArticleImage(article.id, article.category, article)}
                            alt={article.title_en}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-5 left-5">
                            <span className="inline-block px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md text-teal-300 border border-slate-800/60 shadow-xs">
                              {t(article.category as any)}
                            </span>
                          </div>
                          <div className="absolute top-5 right-5 bg-teal-500 text-slate-950 font-black text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{readTime} min read</span>
                          </div>
                        </div>
                        
                        <div className="p-6 sm:p-8 space-y-4 text-left">
                          <h3 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-slate-100 leading-snug tracking-tight group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors font-display">
                            {language === 'en' ? article.title_en : article.title_ha}
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-4 leading-relaxed font-medium">
                            {language === 'en' ? article.content_en : article.content_ha}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between px-6 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6 border-t border-slate-100 dark:border-slate-800/60 text-xs bg-slate-50/50 dark:bg-slate-900/20">
                        <div className="flex flex-col gap-1 text-left">
                          <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                            {new Date(article.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'ha-NG', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-extrabold uppercase">
                            By {article.author || "Zainab Muhammad"}
                          </span>
                        </div>
                        <span className="text-teal-600 dark:text-teal-400 font-extrabold inline-flex items-center gap-1.5 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                          <span>{language === 'en' ? 'Read full article' : 'Karanta duka labarin'}</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-[32px] max-w-lg mx-auto p-8 space-y-6 shadow-xl shadow-slate-100/10 dark:shadow-none animate-in fade-in zoom-in-95 duration-300">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-950 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 dark:border-slate-800">
                  <FileText className="w-10 h-10 text-teal-500 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-black text-slate-900 dark:text-white font-display">
                    {language === 'en' ? 'No Articles Found' : 'Babu Labaran da Aka Samu'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                    {language === 'en'
                      ? "We couldn't find any public health articles matching your criteria. Try widening your search or selecting a different health topic."
                      : "Ba mu sami wani labarin lafiya da ya dace da bincikenku ba. Gwada canza kalmomin bincike ko sashen duba labarai."}
                  </p>
                </div>
                <button
                  onClick={() => { setArticleSearch(''); setSelectedCategory('all'); }}
                  className="bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white font-black text-xs uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-md shadow-teal-500/10 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
                >
                  {language === 'en' ? 'Reset All Filters' : 'Sake Saita Bincike'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW C: HOSPITALS DIRECTORY */}
        {view === 'hospitals' && (
          <div id="view-hospitals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
            {/* Title Section */}
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 font-display">
                {language === 'en' ? 'Interactive Hospital Directory' : 'Rajistar Asibitocin Jihar Zamfara'}
              </h2>
              <p className="text-slate-500 text-sm md:text-base">
                {language === 'en'
                  ? 'Locate nearest health facilities, secondary general clinics, and specialist trauma centers. Filter by Local Government Area (LGA) or key specialties.'
                  : "Nemo asibitoci mafi kusa, babban asibitin yankunanku, da rukunin kwararru. Tace asibitoci ta Hukumar Gida (LGA) ko nau'in sabis."}
              </p>
            </div>

            {/* Filter controls */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Search input */}
              <div className="md:col-span-7 relative">
                <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  id="hospital-search-input"
                  type="text"
                  placeholder={t('searchHospitals')}
                  value={hospitalSearch}
                  onChange={(e) => setHospitalSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-teal-500 text-sm font-semibold"
                />
                {hospitalSearch && (
                  <button 
                    onClick={() => setHospitalSearch('')}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* LGA Dropdown filter */}
              <div className="md:col-span-5 relative">
                <Filter className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <select
                  id="hospital-lga-select"
                  value={selectedLga}
                  onChange={(e) => setSelectedLga(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-teal-500 text-sm font-semibold appearance-none cursor-pointer"
                >
                  <option value="all">{t('allLgas')}</option>
                  {ZAMFARA_LGAS.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga} LGA
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Directory Cards Grid */}
            {isSearching ? (
              <ViewSkeleton type="hospitals" />
            ) : filteredHospitals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredHospitals.map((hosp) => (
                  <div
                    key={hosp.id}
                    id={`hospital-card-${hosp.id}`}
                    className="bg-white dark:bg-slate-900 rounded-[20px] border border-slate-100 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:-translate-y-1.5 duration-300 transition-all group h-full"
                  >
                    <div>
                      {/* Hospital Featured Image */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950">
                        <img
                          src={getHospitalImage(hosp.id)}
                          alt={hosp.name}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-4 left-4 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800/60 text-[9px] font-black uppercase tracking-wider text-teal-300 flex items-center gap-1.5 shadow-xs">
                          <MapPin className="w-3 h-3 text-teal-400" />
                          <span>{hosp.location.split(' ').pop() === 'LGA' ? hosp.location : `${hosp.location} LGA`}</span>
                        </div>
                        
                        {/* Status Badge */}
                        <div className="absolute top-4 right-4 bg-emerald-500/90 dark:bg-emerald-600/90 backdrop-blur-xs text-white font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                          <span>Verified</span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4 text-left">
                        {/* Hospital Header */}
                        <div className="space-y-1">
                          <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 leading-snug font-display group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                            {hosp.name}
                          </h3>
                        </div>

                        {/* Specialist services list */}
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                            {t('hospitalServices')}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {hosp.services.map((srv, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800/50 rounded-lg text-[10px] font-bold"
                              >
                                {srv}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Hospital Contact button / Map metadata */}
                    <div className="px-6 py-4.5 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between">
                      <div className="text-left">
                        <p className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('hospitalContact')}</p>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 text-xs tracking-wide">{hosp.contact_number}</p>
                      </div>
                      <a
                        href={`tel:${hosp.contact_number}`}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-3.5 py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5 hover:-translate-y-0.5 active:translate-y-0"
                        title="Call Hospital Hotline"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-[32px] max-w-lg mx-auto p-8 space-y-6 shadow-xl shadow-slate-100/10 dark:shadow-none animate-in fade-in zoom-in-95 duration-300">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-950 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 dark:border-slate-800">
                  <Building2 className="w-10 h-10 text-sky-500 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-black text-slate-900 dark:text-white font-display">
                    {language === 'en' ? 'No Facilities Found' : 'Babu Asibitin da Aka Samu'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                    {language === 'en'
                      ? "We couldn't find any verified healthcare facilities matching your search or selected LGA. Try choosing another LGA or clearing the search bar."
                      : "Ba mu sami wata tabbatacciyar cibiyar lafiya da ta dace da bincikenku ko LGA da aka zaba ba. Gwada duba wani LGA daban."}
                  </p>
                </div>
                <button
                  onClick={() => { setHospitalSearch(''); setSelectedLga('all'); }}
                  className="bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white font-black text-xs uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-md shadow-teal-500/10 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
                >
                  {language === 'en' ? 'Reset Directory' : 'Sake Saita Bincike'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW D: BMI TRACKER */}
        {view === 'bmi' && (
          <div id="view-bmi" className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-in fade-in duration-300">
            {/* Title */}
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 font-display">
                {t('bmiTitle')}
              </h2>
              <p className="text-slate-500 text-xs md:text-sm max-w-xl mx-auto leading-relaxed">
                {t('bmiSubtitle')}
              </p>
            </div>

            {/* Interactive Calculator Box */}
            <div id="bmi-calc-box" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Slider Inputs (Left Panel) */}
              <div className="md:col-span-5 space-y-8">
                <h3 className="text-lg font-bold text-slate-950 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  {language === 'en' ? '1. Provide Parameters' : '1. Sanya Ma\'aunanku'}
                </h3>
                
                {/* Weight range slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-semibold text-slate-600 dark:text-slate-300">{t('weightLabel')}</label>
                    <span className="text-teal-600 font-extrabold text-lg">{weight} kg</span>
                  </div>
                  <input
                    id="bmi-slider-weight"
                    type="range"
                    min="30"
                    max="150"
                    value={weight}
                    onChange={(e) => setWeight(parseInt(e.target.value))}
                    className="w-full accent-teal-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>30 kg</span>
                    <span>90 kg</span>
                    <span>150 kg</span>
                  </div>
                </div>

                {/* Height range slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-semibold text-slate-600 dark:text-slate-300">{t('heightLabel')}</label>
                    <span className="text-teal-600 font-extrabold text-lg">{height} cm</span>
                  </div>
                  <input
                    id="bmi-slider-height"
                    type="range"
                    min="100"
                    max="220"
                    value={height}
                    onChange={(e) => setHeight(parseInt(e.target.value))}
                    className="w-full accent-teal-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>100 cm</span>
                    <span>160 cm</span>
                    <span>220 cm</span>
                  </div>
                </div>

                {/* Quick informational note regarding data privacy */}
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-800 text-xs flex gap-2.5">
                  <Info className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <p className="leading-relaxed">
                    {language === 'en'
                      ? 'Local sandbox security: Any inputs and computed outputs stay fully sandboxed on this device.'
                      : 'Tsaron bayanai: Ma\'auninku suna nan a wayarku kawai. Ba a aikawa kowa ba.'}
                  </p>
                </div>
              </div>

              {/* Outputs & Guidance Panel (Right Panel) */}
              <div className="md:col-span-7 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-slate-950 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  {language === 'en' ? '2. Instant Health Assessment' : '2. Sakamakon Ma\'auninku'}
                </h3>

                {bmiResult ? (
                  <div className="space-y-6">
                    {/* Circle Score Indicator */}
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      <div className="w-28 h-28 rounded-full bg-teal-600 flex flex-col items-center justify-center text-white shadow-md border-4 border-white flex-shrink-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">BMI</span>
                        <span className="text-3xl font-black">{bmiResult}</span>
                      </div>
                      
                      <div className="space-y-2 text-center sm:text-left">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('categoryLabel')}</p>
                        <h4 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                          {bmiCategory === 'underweight' && t('underweightTitle')}
                          {bmiCategory === 'normal' && t('normalTitle')}
                          {bmiCategory === 'overweight' && t('overweightTitle')}
                          {bmiCategory === 'obese' && t('obeseTitle')}
                        </h4>
                        
                        {/* Status bar */}
                        <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden mx-auto sm:mx-0">
                          <div 
                            className={`h-full rounded-full ${
                              bmiCategory === 'underweight' ? 'w-[25%] bg-blue-500' :
                              bmiCategory === 'normal' ? 'w-[50%] bg-green-500' :
                              bmiCategory === 'overweight' ? 'w-[75%] bg-orange-500' :
                              'w-[100%] bg-red-500'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Local Wellness Guidance advice box */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-teal-700 font-bold text-xs uppercase tracking-wider">
                        <Activity className="w-4 h-4 text-teal-600 animate-pulse" />
                        <span>{t('recLabel')}</span>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        {bmiCategory === 'underweight' && t('underweightRec')}
                        {bmiCategory === 'normal' && t('normalRec')}
                        {bmiCategory === 'overweight' && t('overweightRec')}
                        {bmiCategory === 'obese' && t('obeseRec')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 text-xs italic">
                    {language === 'en' ? 'Move the sliders to compute assessment' : 'Auna nauyinka ta canza maki'}
                  </p>
                )}
              </div>

            </div>
          </div>
        )}

        {/* VIEW E: EMERGENCY HUB */}
        {view === 'emergency' && (
          <div id="view-emergency" className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-in fade-in duration-300">
            {/* Title */}
            <div className="text-center space-y-3">
              <span className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-[10px] font-bold uppercase tracking-wider border border-red-200 dark:border-red-900/30 inline-block">
                {language === 'en' ? 'Active 24/7 Response Portal' : 'Shafin Gaggawa Na 24/7'}
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 font-display">
                {t('emergencyTitle')}
              </h2>
              <p className="text-slate-500 text-xs md:text-sm max-w-xl mx-auto leading-relaxed">
                {t('emergencySubtitle')}
              </p>
            </div>

            {/* Hotline click to dial items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
              {[
                { name: t('policeLine'), number: "112", desc: "Zamfara State Police Command HQ, Gusau", icon: ShieldCheck, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40" },
                { name: t('ambulanceService'), number: "+234 803 123 4567", desc: "Federal Medical Centre Gusau Main Ward", icon: Heart, color: "text-rose-500 bg-rose-50 dark:bg-rose-950/40" },
                { name: t('disasterAgency'), number: "0800-CALL-SEMA", desc: "Zamfara State Emergency Management Agency", icon: ShieldAlert, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40" },
                { name: t('roadSafety'), number: "122", desc: "Federal Road Safety Sector Command Zamfara", icon: Activity, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" },
                { name: t('fireService'), number: "0803-900-FIRE", desc: "Gusau Central Fire Station Coordination Office", icon: AlertCircle, color: "text-orange-500 bg-orange-50 dark:bg-orange-950/40" }
              ].map((hl, idx) => {
                const IconComponent = hl.icon;
                return (
                  <div
                    key={idx}
                    id={`emergency-card-${idx}`}
                    className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-[20px] p-6 flex justify-between items-center shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:-translate-y-1.5 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-800/50 flex-shrink-0 group-hover:scale-105 transition-transform ${hl.color}`}>
                        <IconComponent className="w-6 h-6 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-extrabold text-slate-950 dark:text-slate-100 text-sm leading-snug">{hl.name}</h3>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-tight">{hl.desc}</p>
                        <span className="inline-block bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400 font-extrabold text-[11px] px-2.5 py-0.5 rounded-full border border-red-100 dark:border-red-900/30 tracking-wider">
                          {hl.number}
                        </span>
                      </div>
                    </div>
                    <a
                      href={`tel:${hl.number}`}
                      className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg shadow-red-500/10 hover:shadow-red-500/20 hover:scale-105 cursor-pointer transition-all active:scale-95 flex-shrink-0"
                      title={t('quickDial')}
                    >
                      <PhoneCall className="w-5 h-5" />
                    </a>
                  </div>
                );
              })}
            </div>

            {/* Emergency Advice block */}
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-red-800 font-extrabold">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 animate-pulse" />
                <h3 className="text-base font-bold uppercase tracking-wider">
                  {language === 'en' ? 'First Aid Advice (Emergency Preparedness)' : 'Shawarwarin Taimakon Gaggawa'}
                </h3>
              </div>
              
              <div className="text-xs md:text-sm text-red-900/90 space-y-3 leading-relaxed">
                <p>
                  <strong>1. {language === 'en' ? 'Fever & Malaria Crisis:' : 'Zazzabi da Cizon Sauro:'}</strong>{' '}
                  {language === 'en'
                    ? 'Keep the patient in a cool room. Apply damp clean cloths with normal water (not freezing cold) to the forehead and armpits to lower temperature. Ensure they take oral rehydration fluids.'
                    : 'A kiyaye mara lafiya a daki mai sanyi. Shafa masa mayafi da aka jika da ruwan sanyi a goshi da karkashin hamata domin rage zafi.'}
                </p>
                <p>
                  <strong>2. {language === 'en' ? 'Choking / Breathing Distress:' : 'Shaƙewa ko Matsalar Numfashi:'}</strong>{' '}
                  {language === 'en'
                    ? 'Sit the patient upright. Unbutton tight collars. If foreign objects are lodged in the throat, execute back-blows instantly. Call the ambulance ward immediately.'
                    : 'Zaunar da mara lafiya a tsaye. Kwance maballin rigarsa idan akwai matsin baki. Idan akwai wani abu a makogwaronsa, buga bayansa da wuri.'}
                </p>
              </div>

              <p className="text-[10px] text-red-700 font-semibold border-t border-red-200/50 pt-3">
                {t('emergencyDisclaimer')}
              </p>
            </div>
          </div>
        )}

        {/* VIEW F: FEEDBACK */}
        {view === 'feedback' && (
          <div id="view-feedback" className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-in fade-in duration-300">
            {/* Title */}
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 font-display">
                {t('feedbackTitle')}
              </h2>
              <p className="text-slate-500 text-sm">
                {t('feedbackSubtitle')}
              </p>
            </div>

            {/* Submission Form box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-xs">
              <form id="feedback-form" onSubmit={handleFeedbackSubmit} className="space-y-6">
                
                {/* User Name */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{language === 'en' ? 'Your Name' : 'Sunanka'}</label>
                  <input
                    id="feedback-name"
                    type="text"
                    required
                    placeholder={t('namePlaceholder')}
                    value={feedbackForm.user_name}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, user_name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 text-sm font-semibold"
                  />
                </div>

                {/* Email address */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{language === 'en' ? 'Email Address' : 'Imel dinka'}</label>
                  <input
                    id="feedback-email"
                    type="email"
                    required
                    placeholder={t('emailPlaceholder')}
                    value={feedbackForm.email}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, email: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 text-sm font-semibold"
                  />
                </div>

                {/* Message block */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{language === 'en' ? 'Message / Report' : 'Sako ko Tambayoyi'}</label>
                  <textarea
                    id="feedback-message"
                    required
                    rows={5}
                    placeholder={t('messagePlaceholder')}
                    value={feedbackForm.message}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 text-sm font-semibold leading-relaxed"
                  />
                </div>

                {/* Submit button */}
                <button
                  id="feedback-submit-btn"
                  type="submit"
                  disabled={isSubmittingFeedback}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {isSubmittingFeedback ? t('submitting') : t('submit')}
                </button>
              </form>

              {/* Success Alert Banner */}
              {feedbackSuccess && (
                <div id="feedback-success-banner" className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs flex items-center gap-3 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <p className="font-semibold">{t('feedbackSuccess')}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW H: RESOURCES LIBRARY */}
        {view === 'resources' && (
          <div id="view-resources" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-in fade-in duration-300">
            {/* Elegant Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1.5">
                <span className="px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 text-[10px] font-black uppercase tracking-widest border border-teal-100 dark:border-teal-900/30">
                  {language === 'en' ? 'Educational Resource Center' : 'Majalisar Ilimi da Sani'}
                </span>
                <h2 className="text-3xl font-black text-slate-950 dark:text-slate-100 font-display">
                  {language === 'en' ? 'Health Resources & Guidelines' : 'Hanyoyin Lafiya da Ka’idoji'}
                </h2>
                <p className="text-slate-500 text-xs md:text-sm max-w-xl font-medium leading-relaxed">
                  {language === 'en'
                    ? 'Download verified clinical brochures, research publications, and regional wellness manuals. All documents are vetted by regional health advisors.'
                    : 'Zazzage ƙasidu na asibiti, littattafan bincike, da jagororin lafiya na jihar Zamfara waɗanda masana suka tabbatar.'}
                </p>
              </div>
            </div>

            {/* Vetted Search and Filter Rail */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 flex flex-col md:flex-row gap-4 justify-between items-center shadow-xs">
              {/* Search input bar */}
              <div className="relative w-full md:max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={language === 'en' ? "Search resources..." : "Nemo takardu ko bayanai..."}
                  value={resourceSearch}
                  onChange={(e) => setResourceSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-semibold focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Category pills */}
              <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
                {([
                  { id: 'all', en: 'All Resources', ha: 'Duk Albarkatu' },
                  { id: 'brochures', en: 'Brochures / Flyers', ha: 'Kasidu' },
                  { id: 'research', en: 'Research Papers', ha: 'Littattafan Bincike' },
                  { id: 'toolkits', en: 'Action Toolkits', ha: 'Jagororin Aiki' }
                ] as const).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setResourceCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      resourceCategory === cat.id
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {language === 'en' ? cat.en : cat.ha}
                  </button>
                ))}
              </div>
            </div>

            {/* Resource Items Grid */}
            {isSearching ? (
              <ViewSkeleton type="resources" />
            ) : resources.filter(res => {
              const matchesSearch = 
                res.title_en.toLowerCase().includes(resourceSearch.toLowerCase()) ||
                res.title_ha.toLowerCase().includes(resourceSearch.toLowerCase()) ||
                res.description_en.toLowerCase().includes(resourceSearch.toLowerCase()) ||
                res.description_ha.toLowerCase().includes(resourceSearch.toLowerCase());
              const matchesCat = resourceCategory === 'all' || res.category === resourceCategory;
              return matchesSearch && matchesCat;
            }).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resources.filter(res => {
                  const matchesSearch = 
                    res.title_en.toLowerCase().includes(resourceSearch.toLowerCase()) ||
                    res.title_ha.toLowerCase().includes(resourceSearch.toLowerCase()) ||
                    res.description_en.toLowerCase().includes(resourceSearch.toLowerCase()) ||
                    res.description_ha.toLowerCase().includes(resourceSearch.toLowerCase());
                  const matchesCat = resourceCategory === 'all' || res.category === resourceCategory;
                  return matchesSearch && matchesCat;
                }).map((res) => {
                  const isPdf = res.file_type === 'pdf';
                  const isDoc = res.file_type === 'docx';
                  const isZip = res.file_type === 'zip';
                  return (
                    <div
                      key={res.id}
                      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-[20px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:-translate-y-1.5 duration-300 transition-all flex flex-col justify-between group h-full"
                    >
                      <div className="space-y-4">
                        {/* Header format icon & tag */}
                        <div className="flex justify-between items-start">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-widest border ${
                            res.category === 'brochures' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-100/50' :
                            res.category === 'research' ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-100/50' :
                            'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-100/50'
                          }`}>
                            {res.category}
                          </span>
                          
                          <div className={`p-2 rounded-xl border ${
                            isPdf ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-100/50' :
                            isDoc ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-100/50' :
                            isZip ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100/50' :
                            'bg-slate-50 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 border-slate-150/50'
                          }`}>
                            {isPdf && <FileText className="w-4.5 h-4.5" />}
                            {isDoc && <FileSpreadsheet className="w-4.5 h-4.5" />}
                            {isZip && <HardDrive className="w-4.5 h-4.5" />}
                            {!isPdf && !isDoc && !isZip && <File className="w-4.5 h-4.5" />}
                          </div>
                        </div>

                        {/* Title and descriptions */}
                        <div className="space-y-1.5 text-left">
                          <h4 className="font-black text-slate-900 dark:text-slate-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors text-sm font-display leading-snug">
                            {language === 'en' ? res.title_en : res.title_ha}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                            {language === 'en' ? res.description_en : res.description_ha}
                          </p>
                        </div>
                      </div>

                      {/* Footer Details and Download Action */}
                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 mt-5 flex justify-between items-center bg-slate-50/20 dark:bg-slate-900/10">
                        <div className="text-left text-[10px] font-mono text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">
                          <p>{res.file_type}</p>
                          <p>{(res.file_size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        
                        <a
                          href={res.file_url || "#"}
                          download={res.file_name}
                          className="bg-slate-100 dark:bg-slate-800 hover:bg-teal-600 dark:hover:bg-teal-500 hover:text-white dark:hover:text-white text-slate-700 dark:text-slate-300 font-extrabold text-[10px] uppercase tracking-wider px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0 shadow-xs"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{language === 'en' ? 'Download' : 'Zazzage'}</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-[32px] max-w-lg mx-auto p-8 space-y-6 shadow-xl shadow-slate-100/10 dark:shadow-none animate-in fade-in zoom-in-95 duration-300">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-950 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 dark:border-slate-800">
                  <HelpCircle className="w-10 h-10 text-teal-500 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-black text-slate-900 dark:text-white font-display">
                    {language === 'en' ? 'No Resources Found' : 'Babu Takardu da Aka Samu'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                    {language === 'en'
                      ? "We couldn't find any public health guidelines or resources matching your search or filter choice. Try adjusting your category or resetting files."
                      : "Ba mu sami wata takarda ko jagorar lafiya da ta dace da bincikenku ba. Gwada duba wani rukunin na daban."}
                  </p>
                </div>
                <button
                  onClick={() => { setResourceSearch(''); setResourceCategory('all'); }}
                  className="bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white font-black text-xs uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-md shadow-teal-500/10 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
                >
                  {language === 'en' ? 'Clear Filters' : 'Sake Saita Bincike'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW H: HEALTH CAMPAIGNS */}
        {view === 'campaigns' && (
          <div id="view-campaigns" className="py-10 animate-in fade-in duration-300">
            <CampaignsView language={language} />
          </div>
        )}

        {/* VIEW I: FIRST AID GUIDE */}
        {view === 'firstaid' && (
          <div id="view-firstaid" className="py-10 animate-in fade-in duration-300">
            <FirstAidView language={language} />
          </div>
        )}

        {/* VIEW J: MEDICINE LIBRARY */}
        {view === 'medicines' && (
          <div id="view-medicines" className="py-10 animate-in fade-in duration-300">
            <MedicinesView language={language} />
          </div>
        )}

        {/* VIEW K: AI HEALTH ASSISTANT FULL PAGE */}
        {view === 'ai-assistant' && (
          <div id="view-ai-assistant" className="animate-in fade-in duration-300">
            <AIHealthAssistant language={language} onNavigateView={(v: string) => setView(v as any)} />
          </div>
        )}

        {/* VIEW L: TUNANI (BRAINPLAY & WELLNESS) */}
        {view === 'tunani' && (
          <div id="view-tunani-wrapper" className="animate-in fade-in duration-300">
            <TunaniView language={language} />
          </div>
        )}

        {/* VIEW M: ZUMUNCI (CONNECTED LIVES) */}
        {view === 'zumunci' && (
          <div id="view-zumunci-wrapper" className="animate-in fade-in duration-300">
            <ZumunciView language={language} />
          </div>
        )}


            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Footer Block */}
      <footer id="hlz-footer" className="bg-slate-900 text-white border-t border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Brand & Strategic Alignment */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-teal-500 flex items-center justify-center text-slate-950 font-black">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg font-display tracking-tight">
                {t('appName')}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              An offline-first-ready community wellness library addressing public health discrepancies in Zamfara State. Designed in full compliance with United Nations Sustainable Development Goal 3.
            </p>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                {language === 'en' ? 'Active Local Sandbox Mode' : 'Tsarin Kwaikwayo na Gida Active'}
              </span>
            </div>
            
            {/* Social Media handles */}
            <div className="flex items-center gap-2.5 pt-1">
              <a href="#" className="p-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-all hover:-translate-y-0.5" title="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-all hover:-translate-y-0.5" title="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-all hover:-translate-y-0.5" title="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-all hover:-translate-y-0.5" title="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {language === 'en' ? 'Quick Jump' : 'Kewaya Shafin'}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 text-left">
              <button onClick={() => setView('home')} className="text-left hover:text-white transition-colors cursor-pointer">{t('home')}</button>
              <button onClick={() => setView('articles')} className="text-left hover:text-white transition-colors cursor-pointer">{t('articles')}</button>
              <button onClick={() => setView('hospitals')} className="text-left hover:text-white transition-colors cursor-pointer">{t('hospitals')}</button>
              <button onClick={() => setView('campaigns')} className="text-left hover:text-white transition-colors cursor-pointer">{language === 'en' ? 'Campaigns' : 'Yakin Neman Lafiya'}</button>
              <button onClick={() => setView('firstaid')} className="text-left hover:text-white transition-colors cursor-pointer">{language === 'en' ? 'First Aid' : 'Taimakon Gaggawa'}</button>
              <button onClick={() => setView('medicines')} className="text-left hover:text-white transition-colors cursor-pointer">{language === 'en' ? 'Medicines' : 'Magunguna'}</button>
              <button onClick={() => setView('bmi')} className="text-left hover:text-white transition-colors cursor-pointer">{t('bmi')}</button>
              <button onClick={() => setView('emergency')} className="text-left hover:text-white transition-colors cursor-pointer">{t('emergency')}</button>
              <button onClick={() => setView('feedback')} className="text-left hover:text-white transition-colors cursor-pointer">{language === 'en' ? 'Feedback' : 'Aika Shafi'}</button>
            </div>
          </div>

          {/* Column 3: Localized emergency hotline dial info */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {language === 'en' ? 'Zamfara Primary Response' : 'Taimako a Zamfara'}
            </h4>
            <p className="text-xs text-slate-300">
              {language === 'en' 
                ? 'For direct emergencies, utilize the active hotline:' 
                : 'Idan akwai gaggawa, kira lambar waya kai tsaye:'}
            </p>
            <div className="flex items-center gap-3 bg-slate-800 p-3.5 rounded-xl border border-slate-700 w-fit">
              <PhoneCall className="w-5 h-5 text-red-500 animate-pulse flex-shrink-0" />
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{t('policeLine')}</p>
                <p className="font-extrabold text-slate-100 text-sm">112 (Toll Free)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Copy / Credits footer bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© 2026 HealthyLife Zamfara. Designed and Developed by Zainab Muhammad.</p>
        </div>
      </footer>

      {/* Elegant Full-Article Viewer Modal */}
      {activeArticleModal && (
        <ArticleDetailsView
          article={articles.find(a => a.id === activeArticleModal.id) || activeArticleModal}
          articles={articles}
          language={language}
          onClose={() => setActiveArticleModal(null)}
          onNavigate={(art) => {
            setActiveArticleModal(art);
            const container = document.getElementById('modal-scroll-container');
            if (container) container.scrollTop = 0;
          }}
          onVote={(id, voteType) => {
            if (votedArticles[id]) {
              addToast('info', language === 'en' ? 'You have already voted on this article!' : "Kun riga kun jefa kuri'a a kan wannan labarin!");
              return;
            }
            const currentArt = articles.find(a => a.id === id);
            if (!currentArt) return;
            const updated = {
              ...currentArt,
              helpful_votes: voteType === 'helpful' ? (currentArt.helpful_votes || 0) + 1 : currentArt.helpful_votes,
              unhelpful_votes: voteType === 'unhelpful' ? (currentArt.unhelpful_votes || 0) + 1 : currentArt.unhelpful_votes,
            };
            localDB.updateArticle(id, updated);
            setArticles(localDB.getArticles());
            setVotedArticles(prev => ({ ...prev, [id]: voteType }));
            addToast('success', language === 'en' ? 'Thank you for your feedback!' : 'Mun gode da ra\'ayoyinku!');
          }}
          onComment={(id, name, email, text) => {
            const currentArt = articles.find(a => a.id === id);
            if (!currentArt) return;
            const newComment = {
              id: Date.now(),
              user_name: name,
              email: email || undefined,
              message: text,
              created_at: new Date().toISOString()
            };
            const updated = {
              ...currentArt,
              comments: [newComment, ...(currentArt.comments || [])]
            };
            localDB.updateArticle(id, updated);
            setArticles(localDB.getArticles());
            addToast('success', language === 'en' ? 'Comment posted successfully!' : 'An tura tsokacin nasara!');
          }}
          userVote={votedArticles[activeArticleModal.id]}
          getArticleImage={getArticleImage}
          t={t}
        />
      )}

      {/* Safe State-Driven Delete Confirmation Modal */}
      {deleteTarget && (
        <div id="delete-confirm-modal" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 md:p-8 space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-50 text-red-600 rounded-2xl flex-shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-950 leading-snug">
                  {language === 'en' ? 'Confirm Deletion' : 'Tabbatar da Goge Bayani'}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  {deleteTarget.type === 'article'
                    ? (language === 'en' 
                        ? 'Are you sure you want to permanently delete this public health article? This action cannot be undone and will remove it from the dashboard immediately.' 
                        : 'Shin kuna da tabbacin kuna son goge wannan labarin lafiya gaba daya? Ba za a iya dawo da shi ba bayan an goge shi daga shafin.')
                    : (language === 'en'
                        ? 'Are you sure you want to permanently delete this hospital facility? This action cannot be undone and will remove it from the active directory.'
                        : 'Shin kuna da tabbacin kuna son goge wannan asibiti gaba daya? Ba za a iya dawo da shi ba bayan an goge shi daga rajistar.')
                  }
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 justify-end pt-4 border-t border-slate-100">
              <button
                id="btn-confirm-delete-cancel"
                onClick={() => setDeleteTarget(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-4.5 py-2.5 rounded-xl text-xs transition-colors cursor-pointer uppercase tracking-wider"
              >
                {t('cancel')}
              </button>
              <button
                id="btn-confirm-delete-submit"
                onClick={() => {
                  if (deleteTarget.type === 'article') {
                    localDB.deleteArticle(deleteTarget.id as number);
                    addToast('success', language === 'en' ? 'Article deleted permanently.' : 'An goge labarin gaba daya.');
                  } else if (deleteTarget.type === 'hospital') {
                    localDB.deleteHospital(deleteTarget.id as number);
                    addToast('success', language === 'en' ? 'Hospital directory entry deleted permanently.' : 'An goge asibitin gaba daya.');
                  }
                  refreshData();
                  setDeleteTarget(null);
                }}
                className="bg-red-600 hover:bg-red-700 text-white font-extrabold px-4.5 py-2.5 rounded-xl text-xs transition-colors cursor-pointer uppercase tracking-wider shadow-sm shadow-red-500/15"
              >
                {language === 'en' ? 'Delete Permanently' : 'Goge Gaba Daya'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forgot PIN Modal Dialog */}
      {isResetModalOpen && (
        <div id="forgot-pin-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 md:p-8 space-y-6">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  {language === 'en' ? 'Reset Administrator PIN' : 'Sake Sanya PIN na Admin'}
                </h3>
                <p className="text-slate-500 text-xs">
                  {resetStep === 'verify' 
                    ? (language === 'en' ? 'Step 1: Verify your admin email address' : 'Mataki na 1: Tabbatar da adireshin imel dinka')
                    : (language === 'en' ? 'Step 2: Create a new 4-digit PIN' : 'Mataki na 2: Kirkiro sabon PIN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetStep === 'verify' ? (
              /* Step 1: Verify Email Form */
              <form id="verify-email-form" onSubmit={handleVerifyEmailForReset} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    {language === 'en' ? 'Administrator Email' : 'Imel na Admin'}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your registered email address"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-950 focus:outline-hidden focus:border-teal-500 focus:bg-white text-sm font-semibold"
                  />
                </div>

                {resetError && (
                  <div className="p-3 bg-red-50 text-red-800 rounded-lg text-xs flex gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(false)}
                    className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    {language === 'en' ? 'Verify Email' : 'Tabbatar da Imel'}
                  </button>
                </div>
              </form>
            ) : (
              /* Step 2: Create New PIN Form */
              <form id="set-new-pin-form" onSubmit={handleUpdatePin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    {language === 'en' ? 'New 4-Digit PIN' : 'Sabon PIN Lambobi 4'}
                  </label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    pattern="\d{4}"
                    inputMode="numeric"
                    placeholder="••••"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-950 focus:outline-hidden focus:border-teal-500 focus:bg-white text-sm font-semibold tracking-widest text-center"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    {language === 'en' ? 'Confirm New PIN' : 'Tabbatar da Sabon PIN'}
                  </label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    pattern="\d{4}"
                    inputMode="numeric"
                    placeholder="••••"
                    value={confirmNewPin}
                    onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-950 focus:outline-hidden focus:border-teal-500 focus:bg-white text-sm font-semibold tracking-widest text-center"
                  />
                </div>

                {resetError && (
                  <div className="p-3 bg-red-50 text-red-800 rounded-lg text-xs flex gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetStep('verify')}
                    className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    {language === 'en' ? 'Back' : 'Koma baya'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    {language === 'en' ? 'Update PIN' : 'Sabunta PIN'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Dynamic Toast Notifications (WCAG 2.1 AA Compliant Portal) */}
      <div 
        id="hlz-toast-portal" 
        className="fixed top-5 right-5 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none"
        role="log"
        aria-live="assertive"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95, transition: { duration: 0.15 } }}
              layout
              className="relative pointer-events-auto flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-[0_12px_40px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] w-full overflow-hidden"
            >
              {/* Type Accent Bar */}
              <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                toast.type === 'success' ? 'bg-emerald-500' :
                toast.type === 'error' ? 'bg-rose-500' :
                toast.type === 'warning' ? 'bg-amber-500' :
                'bg-sky-500'
              }`} />
              
              <div className="flex-1 space-y-1 pl-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {toast.type}
                  </span>
                  <button 
                    onClick={() => {
                      setToasts(prev => prev.filter(t => t.id !== toast.id));
                    }}
                    className="p-1 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-relaxed text-left">
                  {toast.message}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Floating Bottom-Right Controls Stack */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col-reverse items-end gap-3 pointer-events-none">
        
        {/* 1. Floating AI Health Assistant Navigation Trigger */}
        {view !== 'ai-assistant' && (
          <div className="pointer-events-auto flex items-center gap-2">
            <motion.div
              initial={{ opacity: 0, x: 10, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              onClick={() => setView('ai-assistant')}
              className="hidden sm:flex items-center gap-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-emerald-500/30 shadow-lg cursor-pointer hover:border-emerald-500/60 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Ask HealthyLife AI</span>
            </motion.div>

            <motion.button
              id="btn-floating-ai-navigate"
              aria-label="Open AI Health Assistant"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => setView('ai-assistant')}
              className="p-4 rounded-full shadow-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-green-500 text-white ring-4 ring-emerald-500/30 hover:ring-emerald-500/50 shadow-emerald-600/40 cursor-pointer flex items-center justify-center transition-all"
            >
              <div className="relative">
                <Sparkles className="w-7 h-7 text-white" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400"></span>
                </span>
              </div>
            </motion.button>
          </div>
        )}

        {/* 2. Scroll to Top Button */}
        <AnimatePresence>
          {showBackToTop && (
            <motion.button
              key="back-to-top"
              id="hlz-back-to-top"
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="pointer-events-auto p-3.5 bg-teal-600 dark:bg-teal-500 hover:bg-teal-700 dark:hover:bg-teal-600 text-white rounded-2xl shadow-[0_8px_25px_rgba(13,148,136,0.3)] dark:shadow-[0_8px_25px_rgba(20,184,166,0.2)] flex items-center justify-center border border-teal-500/10 transition-colors cursor-pointer focus:outline-hidden focus:ring-4 focus:ring-teal-500/20"
              title="Scroll to Top"
              aria-label="Scroll to top of the page"
            >
              <ArrowUp className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>

      </div>
    </div>
        }
      />
    </Routes>
    </>
  );
}
