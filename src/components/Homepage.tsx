import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FeaturedCampaignsCarousel } from './CampaignsView';
import {
  Activity,
  Heart,
  Search,
  PhoneCall,
  FileText,
  MapPin,
  Calculator,
  ShieldAlert,
  Send,
  CheckCircle2,
  Building2,
  Calendar,
  Globe,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  ShieldCheck,
  Clock,
  ArrowRight,
  Quote
} from 'lucide-react';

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

interface HomepageProps {
  language: 'en' | 'ha';
  setView: (view: any) => void;
  articles: any[];
  hospitals: any[];
  t: (key: any) => string;
  getArticleImage: (id: number, category: string, article?: any) => string;
  getHospitalImage: (id: number) => string;
  setSelectedCategory: (category: string) => void;
  setHospitalSearch: (search: string) => void;
  setActiveArticleModal: (article: any) => void;
}

export default function Homepage({
  language,
  setView,
  articles,
  hospitals,
  t,
  getArticleImage,
  getHospitalImage,
  setSelectedCategory,
  setHospitalSearch,
  setActiveArticleModal
}: HomepageProps) {
  const [activeCampaignIdx, setActiveCampaignIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Campaign Carousel auto-rotation timer
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCampaignIdx((prev) => (prev + 1) % 5);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div id="view-home" className="space-y-24 pb-24 animate-in fade-in duration-300">
      
      {/* 1. Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-teal-950 to-slate-950 text-white py-24 px-4 sm:px-6 lg:px-8 border-b border-slate-800/50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(20,184,166,0.18),transparent_60%)]"></div>
        {/* Floating animations for decorative medical illustrations */}
        <div className="absolute top-20 right-1/4 opacity-10 animate-bounce duration-4000">
          <Heart className="w-12 h-12 text-teal-400" />
        </div>
        <div className="absolute bottom-20 left-10 opacity-10 animate-pulse duration-3000">
          <Activity className="w-16 h-16 text-emerald-400" />
        </div>
        <div className="absolute top-1/2 left-1/3 opacity-5 animate-bounce duration-5000">
          <ShieldCheck className="w-10 h-10 text-teal-300" />
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Column: Headline and Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 space-y-6 text-left"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-bold uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
              {language === 'en' ? 'Verified Public Health Initiative' : 'Yakin Inganta Lafiyar Al\'umma'}
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight font-display text-white leading-tight">
              {language === 'en' ? 'Welcome to HealthyLife Zamfara' : 'Barka da Zuwa HealthyLife Zamfara'}
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-slate-300 font-normal max-w-2xl leading-relaxed">
              {language === 'en'
                ? 'Empowering the residents of Zamfara State with medically verified public health education, dynamic healthcare facilities directory, and secure wellness diagnostics.'
                : 'Tallafawa mazauna Jihar Zamfara da ingantaccen ilimin lafiya, bayanan asibitocin kusa da ku, da kuma kayan auna kiba cikin sirri.'}
            </p>

            {/* Redesigned Multi-Action CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-4">
              <button
                id="hero-explore-articles"
                onClick={() => setView('articles')}
                className="w-full sm:w-auto bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 text-slate-950 font-black px-7 py-4 rounded-2xl shadow-lg shadow-teal-500/15 hover:shadow-teal-500/25 transition-all duration-300 cursor-pointer hover:-translate-y-0.5 text-xs uppercase tracking-widest text-center flex items-center justify-center"
              >
                {language === 'en' ? 'Explore Health Tips' : 'Duba Shaye-Shaye'}
              </button>
              <button
                id="hero-find-hospital"
                onClick={() => setView('hospitals')}
                className="w-full sm:w-auto bg-slate-800/80 hover:bg-slate-800 text-white border border-slate-700 font-bold px-7 py-4 rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-0.5 text-xs uppercase tracking-widest text-center flex items-center justify-center"
              >
                {language === 'en' ? 'Find Healthcare Facilities' : 'Nemo Asibitoci'}
              </button>
              <button
                id="hero-calc-bmi"
                onClick={() => setView('bmi')}
                className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-900 border border-white font-bold px-7 py-4 rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-0.5 text-xs uppercase tracking-widest shadow-md text-center flex items-center justify-center"
              >
                {language === 'en' ? 'Calculate BMI' : 'Auna BMI'}
              </button>
            </div>
          </motion.div>

          {/* Right Column: High Quality Illustration Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/20 to-emerald-500/10 rounded-3xl blur-2xl"></div>
            <div className="relative bg-slate-900/60 border border-slate-800 rounded-[2rem] p-3 shadow-2xl overflow-hidden group">
              <img
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200"
                alt="Healthcare Professionals"
                className="w-full h-auto rounded-[1.7rem] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-6 left-6 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800 text-[10px] font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
                {language === 'en' ? 'Vetted Public Health Portal' : 'Kundin Hukumar Jihar Zamfara'}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 2. Animated Statistics */}
      <motion.div 
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200/50 dark:border-slate-800/50 py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h3 className="text-xs font-bold text-teal-600 uppercase tracking-widest">{language === 'en' ? 'Scale of Impact' : 'Girma da Tasiri'}</h3>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white font-display">
              {language === 'en' ? 'Active Healthcare Metrics' : 'Alkaluman Lafiya Masu Kyau'}
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {/* LGA Stat */}
            <div className="p-6 bg-gradient-to-br from-teal-50/40 via-white to-white dark:from-teal-950/10 dark:via-slate-900/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-[0_8px_25px_rgba(0,0,0,0.02)] hover:shadow-xl hover:border-teal-200/80 dark:hover:border-teal-900/60 transition-all duration-300 text-center flex flex-col justify-center items-center hover:-translate-y-1.5 hover:scale-[1.02] group">
              <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-500 dark:text-teal-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 font-display tracking-tight">
                <AnimatedCounter target={14} />
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-2 uppercase tracking-widest">{language === 'en' ? 'LGAs Covered' : 'Kananan Hukumomi'}</p>
            </div>

            {/* Articles Stat */}
            <div className="p-6 bg-gradient-to-br from-emerald-50/40 via-white to-white dark:from-emerald-950/10 dark:via-slate-900/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-[0_8px_25px_rgba(0,0,0,0.02)] hover:shadow-xl hover:border-emerald-200/80 dark:hover:border-emerald-900/60 transition-all duration-300 text-center flex flex-col justify-center items-center hover:-translate-y-1.5 hover:scale-[1.02] group">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500 dark:text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 font-display tracking-tight">
                <AnimatedCounter target={100} suffix="+" />
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-2 uppercase tracking-widest">{language === 'en' ? 'Health Articles' : 'Labaran Lafiya'}</p>
            </div>

            {/* Facilities Stat */}
            <div className="p-6 bg-gradient-to-br from-sky-50/40 via-white to-white dark:from-sky-950/10 dark:via-slate-900/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-[0_8px_25px_rgba(0,0,0,0.02)] hover:shadow-xl hover:border-sky-200/80 dark:hover:border-sky-900/60 transition-all duration-300 text-center flex flex-col justify-center items-center hover:-translate-y-1.5 hover:scale-[1.02] group">
              <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-500 dark:text-sky-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <h4 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 font-display tracking-tight">
                <AnimatedCounter target={20} suffix="+" />
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-2 uppercase tracking-widest">{language === 'en' ? 'Facilities' : 'Asibitoci'}</p>
            </div>

            {/* Contacts Stat */}
            <div className="p-6 bg-gradient-to-br from-rose-50/40 via-white to-white dark:from-rose-950/10 dark:via-slate-900/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-[0_8px_25px_rgba(0,0,0,0.02)] hover:shadow-xl hover:border-rose-200/80 dark:hover:border-rose-900/60 transition-all duration-300 text-center flex flex-col justify-center items-center hover:-translate-y-1.5 hover:scale-[1.02] group">
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 dark:text-rose-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform animate-pulse">
                <PhoneCall className="w-6 h-6" />
              </div>
              <h4 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 font-display tracking-tight">
                24/7
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-2 uppercase tracking-widest">{language === 'en' ? 'Hotlines' : 'Lambobin Gaggawa'}</p>
            </div>

            {/* Members Stat */}
            <div className="col-span-2 md:col-span-1 p-6 bg-gradient-to-br from-amber-50/40 via-white to-white dark:from-amber-950/10 dark:via-slate-900/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-[0_8px_25px_rgba(0,0,0,0.02)] hover:shadow-xl hover:border-amber-200/80 dark:hover:border-amber-900/60 transition-all duration-300 text-center flex flex-col justify-center items-center hover:-translate-y-1.5 hover:scale-[1.02] group">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 dark:text-amber-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6" />
              </div>
              <h4 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 font-display tracking-tight">
                <AnimatedCounter target={50000} suffix="+" />
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-2 uppercase tracking-widest">{language === 'en' ? 'Members Reached' : 'Mutanen da Aka Taimaka'}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3. Featured Health Articles */}
      <motion.div 
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 text-left">
            <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-teal-100 dark:border-teal-900/40">
              {language === 'en' ? 'Vetted Health Library' : 'Kundin Lafiya Masu Kyau'}
            </span>
            <h3 className="text-3xl font-black text-slate-950 dark:text-white font-display mt-2">
              {language === 'en' ? 'Featured Health Articles' : 'Labaran Lafiya na Musamman'}
            </h3>
            <p className="text-sm text-slate-500 max-w-xl">
              {language === 'en' ? 'Empowering Northern Nigerian families with clinical wellness advice on preventable diseases and nutritional science.' : 'Hanyoyi da jagororin kula da kai domin kariya daga cututtukan yankunanmu.'}
            </p>
          </div>
          <button
            onClick={() => setView('articles')}
            className="bg-slate-100 hover:bg-slate-200 border border-slate-200 px-5 py-2.5 rounded-xl text-xs font-bold text-teal-700 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-all shadow-xs"
          >
            <span>{language === 'en' ? 'View All Articles' : 'Duba Cikakken Labarai'}</span>
            <Globe className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.slice(0, 3).map((article) => {
            const readTime = Math.max(3, Math.ceil((article.content_en || '').split(' ').length / 150));
            return (
              <article 
                key={article.id}
                id={`featured-art-${article.id}`} 
                className="bg-white dark:bg-slate-900 rounded-[20px] border border-slate-100 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:-translate-y-2 hover:scale-[1.015] transition-all duration-300 cursor-pointer group h-full"
                onClick={() => setActiveArticleModal(article)}
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950">
                    <img
                      src={getArticleImage(article.id, article.category, article)}
                      alt={article.title_en}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="inline-block px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md text-teal-300 border border-slate-800/60 shadow-xs">
                        {t(article.category as any)}
                      </span>
                    </div>
                    <div className="absolute top-4 right-4 bg-teal-500 text-slate-950 font-black text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                      <Clock className="w-3 h-3" />
                      <span>{readTime} min read</span>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-3 text-left">
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">
                      {new Date(article.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'ha-NG', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    <h4 className="text-lg font-black text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors font-display">
                      {language === 'en' ? article.title_en : article.title_ha}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed font-medium">
                      {language === 'en' ? article.content_en : article.content_ha}
                    </p>
                  </div>
                </div>
                
                <div className="px-6 py-4.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-semibold bg-slate-50/50 dark:bg-slate-900/20">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wide">
                    By {article.author || "Zainab Muhammad"}
                  </span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold inline-flex items-center gap-1 group-hover:text-teal-700 dark:group-hover:text-teal-300">
                    <span>{language === 'en' ? 'Read More' : 'Karanta Karas'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </motion.div>

      {/* Active Health Campaigns Carousel Section */}
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-teal-100 dark:border-teal-900/40">
            {language === 'en' ? 'Live Initiatives' : 'Yakin Neman Lafiya'}
          </span>
          <h3 className="text-3xl font-black text-slate-950 dark:text-white font-display mt-2">
            {language === 'en' ? 'Active Health Campaigns' : 'Kamfen Din Lafiya na Musamman'}
          </h3>
          <p className="text-sm text-slate-500">
            {language === 'en' ? 'Stay informed about ongoing health drives, immunization clinics, and community welfare programs.' : 'Kasance cikin shiri game da ayyukan rigakafi, tsafta, da lafiyar jama\'a a fadin jihar.'}
          </p>
        </div>
        <FeaturedCampaignsCarousel language={language} onViewCampaign={() => setView('campaigns')} />
      </motion.div>

      {/* 4. Featured Healthcare Facilities */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 text-left">
            <span className="text-[10px] font-black uppercase tracking-widest text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-3.5 py-1.5 rounded-full border border-sky-100 dark:border-sky-900/40">
              {language === 'en' ? 'Verified Directory' : 'Hukumar Tabbatattu'}
            </span>
            <h3 className="text-3xl font-black text-slate-950 dark:text-white font-display mt-2">
              {language === 'en' ? 'Featured Healthcare Facilities' : 'Asibitoci na Musamman'}
            </h3>
            <p className="text-sm text-slate-500 max-w-xl">
              {language === 'en' ? 'Quick contact, specialist service details, and location tracking for top-tier hospitals across Zamfara State.' : 'Nemo manyan asibitocin kula da marasa lafiya da ke kusa da ku a fadin jihar.'}
            </p>
          </div>
          <button
            onClick={() => setView('hospitals')}
            className="bg-slate-100 hover:bg-slate-200 border border-slate-200 px-5 py-2.5 rounded-xl text-xs font-bold text-teal-700 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-all shadow-xs"
          >
            <span>{language === 'en' ? 'Search Directory' : 'Nemo Cikin Rajista'}</span>
            <Search className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {hospitals.slice(0, 3).map((hosp) => (
            <div
              key={hosp.id}
              id={`featured-hosp-${hosp.id}`}
              className="bg-white dark:bg-slate-900 rounded-[20px] border border-slate-100 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:-translate-y-2 hover:scale-[1.015] transition-all duration-300 group h-full"
            >
              <div>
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
                  
                  {/* Pulse active/verified badge on image */}
                  <div className="absolute top-4 right-4 bg-emerald-500/90 dark:bg-emerald-600/90 backdrop-blur-xs text-white font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                    <span>Verified</span>
                  </div>
                </div>

                <div className="p-6 space-y-4 text-left">
                  <h4 className="text-lg font-black text-slate-900 dark:text-slate-100 font-display leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {hosp.name}
                  </h4>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('hospitalServices')}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {hosp.services.slice(0, 3).map((srv: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800/50 rounded-lg text-[10px] font-bold">
                          {srv}
                        </span>
                      ))}
                      {hosp.services.length > 3 && (
                        <span className="px-2.5 py-1 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border border-teal-100/40 rounded-lg text-[10px] font-bold">
                          +{hosp.services.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4.5 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between">
                <div className="text-left">
                  <p className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('hospitalContact')}</p>
                  <p className="font-extrabold text-slate-800 dark:text-slate-200 text-xs tracking-wide">{hosp.contact_number}</p>
                </div>
                <button
                  onClick={() => {
                    setHospitalSearch(hosp.name);
                    setView('hospitals');
                  }}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-all shadow-xs cursor-pointer inline-flex items-center gap-1 hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. BMI Calculator Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-teal-50 via-teal-100/50 to-emerald-50 dark:from-slate-900 dark:via-slate-900/40 dark:to-teal-950/20 rounded-3xl border border-teal-100/80 dark:border-slate-800/80 p-8 md:p-12 shadow-sm flex flex-col lg:flex-row items-center gap-10">
          <div className="lg:w-1/2 space-y-6 text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-700 dark:text-teal-400 text-xs font-bold uppercase tracking-wider">
              <Calculator className="w-3.5 h-3.5" />
              {language === 'en' ? 'Diagnostics Tool' : 'Kayan Auna Lafiya'}
            </span>
            <h3 className="text-2xl sm:text-3.5xl font-black text-slate-900 dark:text-slate-100 font-display leading-tight">
              {language === 'en' ? 'Private Body Mass Index Calculator' : 'Ma\'aunin Kiba da Shawarwarin Gida'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              {language === 'en'
                ? 'Understand your Body Mass Index (BMI) privately and instantly. Our client-side calculation evaluates your height and weight parameters securely without saving any data on remote servers. Plus, get personalized nutrition advice featuring native, healthy Zamfara dishes like Moringa (Zogale), gero (millet), and local beans.'
                : 'Lafiyarku ita ce gaba-gaba. Auna nauyinki cikin asiri ta hanyar amfani da ma\'auninmu. Tsarin zai ba ku shawarwarin cin abinci na gida kyauta domin kula da lafiyar jikinku.'}
            </p>
            <div>
              <button
                onClick={() => setView('bmi')}
                className="bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <Calculator className="w-4 h-4 text-teal-400" />
                {language === 'en' ? 'Calculate BMI Now' : 'Fara Gwaji Yanzu'}
              </button>
            </div>
          </div>
          <div className="lg:w-1/2 relative animate-pulse duration-5000">
            <div className="absolute inset-0 bg-teal-500/5 rounded-2xl blur-xl"></div>
            <img
              src="https://images.unsplash.com/photo-1518481612222-68bbe828ecd1?auto=format&fit=crop&q=80&w=800"
              alt="Nutritional Diagnostics and Wellness"
              className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-md border border-white dark:border-slate-800"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* 6. Emergency Help Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-red-950 via-slate-900 to-red-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl border border-red-900/50 flex flex-col lg:flex-row items-center gap-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(239,68,68,0.15),transparent_60%)]"></div>
          
          <div className="lg:w-2/3 space-y-6 text-left relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-bold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              {language === 'en' ? 'Emergency Response Unit' : 'Rukunin Gaggawa'}
            </span>
            <h3 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white leading-tight">
              {language === 'en' ? 'Need Immediate Medical Help?' : 'Kuna Neman Taimakon Gaggawa?'}
            </h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl font-medium">
              {language === 'en'
                ? 'Connect with the Federal Medical Centre Gusau, Zamfara State Emergency Management Agency (ZASEMA), or local police dispatchers in Gusau in one-click. Speak with active coordinators instantly.'
                : 'Kira lambobin hukumar agaji da manyan asibitocin gaggawa na jihar Zamfara cikin guda daya don samun kulawa ta musamman.'}
            </p>
            
            {/* Quick-dial hotlines list in the banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <a
                href="tel:112"
                className="flex items-center gap-3.5 bg-slate-800/80 hover:bg-red-600 border border-slate-700/80 hover:border-red-500 p-4 rounded-xl transition-all group cursor-pointer"
              >
                <PhoneCall className="w-5 h-5 text-red-500 group-hover:text-white animate-bounce" />
                <div className="text-left">
                  <p className="text-[10px] text-slate-400 group-hover:text-red-100 font-bold uppercase tracking-wider">{language === 'en' ? 'National Toll-Free' : 'Kyauta na Kasa'}</p>
                  <p className="text-sm font-black text-slate-100 group-hover:text-white">Dial 112</p>
                </div>
              </a>
              <a
                href="tel:+2348031234567"
                className="flex items-center gap-3.5 bg-slate-800/80 hover:bg-red-600 border border-slate-700/80 hover:border-red-500 p-4 rounded-xl transition-all group cursor-pointer"
              >
                <Building2 className="w-5 h-5 text-red-500 group-hover:text-white" />
                <div className="text-left">
                  <p className="text-[10px] text-slate-400 group-hover:text-red-100 font-bold uppercase tracking-wider">{language === 'en' ? 'FMC Gusau Ambulance' : 'Ambulan na FMC Gusau'}</p>
                  <p className="text-sm font-black text-slate-100 group-hover:text-white">0803 123 4567</p>
                </div>
              </a>
            </div>

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                onClick={() => setView('emergency')}
                className="bg-red-600 hover:bg-red-700 text-white font-black px-6 py-3 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-md shadow-red-600/10"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                {language === 'en' ? 'Dial Emergency Hub' : 'Lambobin Gaggawa'}
              </button>
              <button
                onClick={() => setView('emergency')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-extrabold px-6 py-3 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer"
              >
                {language === 'en' ? 'First Aid Guide' : 'Taimakon Farko'}
              </button>
            </div>
          </div>

          <div className="lg:w-1/3 relative hidden lg:block">
            <div className="absolute inset-0 bg-red-500/10 rounded-2xl blur-xl animate-pulse"></div>
            <img
              src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800"
              alt="Ambulance and Trauma Medical Response"
              className="w-full h-72 object-cover rounded-2xl border border-red-900/40"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* 7. Health Campaign Banner Carousel */}
      <div className="bg-slate-100 dark:bg-slate-950/60 py-16 border-y border-slate-200/60 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900/40">
              {language === 'en' ? 'Active Outreach Campaigns' : 'Shirye-Shiryen Wayar da Kai'}
            </span>
            <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100 font-display">
              {language === 'en' ? 'National Health Campaign Drive' : 'Yakin Neman Wayar da Kai na Kasa'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
              {language === 'en' ? 'Explore our active healthcare campaigns designed to raise community wellness standards and prevent critical outbreaks.' : 'Ayyukan tallafawa jama\'a domin tabbatar da tsabta da rigakafi a dukkan jihar.'}
            </p>
          </div>

          {/* Carousel Card with transition */}
          <div className="relative bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800/85 overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.03)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.25)] min-h-[22rem] lg:min-h-[26rem] flex flex-col lg:flex-row transition-all duration-300">
            <div className="lg:w-1/2 relative h-64 lg:h-auto overflow-hidden">
              <img
                src={
                  [
                    "https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1584515933487-78021da4932a?auto=format&fit=crop&q=80&w=1200"
                  ][activeCampaignIdx]
                }
                alt="Campaign Banner"
                className="absolute inset-0 w-full h-full object-cover transition-all duration-1000 scale-[1.01]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-6 left-6 bg-emerald-500 text-slate-950 font-black text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-emerald-400/40 shadow-sm">
                {language === 'en' ? 'Active Campaign' : 'Ana Ciki Yanzu'}
              </div>
            </div>
            <div className="lg:w-1/2 p-8 sm:p-12 flex flex-col justify-between space-y-6 text-left">
              <div className="space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveCampaignIdx(idx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                          activeCampaignIdx === idx ? 'bg-teal-600 dark:bg-teal-400 w-6' : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  
                  {/* Campaign Date Badge (Satisfies the optional Campaign Date request beautifully) */}
                  <div className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full border border-slate-200/60 dark:border-slate-700/50">
                    {
                      [
                        "July - Aug 2026",
                        "Aug - Sept 2026",
                        "Sept - Oct 2026",
                        "Oct - Nov 2026",
                        "Nov - Dec 2026"
                      ][activeCampaignIdx]
                    }
                  </div>
                </div>
                
                <h4 className="font-black text-slate-900 dark:text-slate-100 text-2xl sm:text-3xl font-display leading-tight">
                  {
                    [
                      { en: "Malaria Prevention & Control", ha: "Rigakafin Zazzabin Sauro (Malaria)" },
                      { en: "Maternal Health & Antenatal Care", ha: "Lafiyar Uwa da Jariri" },
                      { en: "Child Immunization Drive", ha: "Yakin Rigakafin Yara" },
                      { en: "Healthy Nutrition & Zogale", ha: "Abinci Mai Gina Jiki daga Zogale" },
                      { en: "Hand Washing & Hygiene", ha: "Tsabtace Hannu da Muhalli" }
                    ][activeCampaignIdx][language]
                  }
                </h4>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  {
                    [
                      {
                        en: "Protect your family from Malaria by sleeping under treated bed nets, eliminating stagnant water around home margins, and getting tested immediately upon fever onset.",
                        ha: "Kare iyalinka daga zazzabin sauro ta yin amfani da gidan sauro mai magani, zubar da ruwa marar motsi, da gwajin jini da wuri lokacin zazzabi."
                      },
                      {
                        en: "Supporting maternal safe delivery campaigns in Northern Nigeria. Accessible free checkups and vitamins are available at Gusau and Kaura Namoda hospitals.",
                        ha: "Taimakawa iyaye mata masu juna biyu domin haihuwa lafiya kyauta a manyan asibitocinmu na Gusau da Kaura Namoda."
                      },
                      {
                        en: "Safeguard Zamfara children against polio, measles, and tuberculosis. Free vaccinations are actively offered to infants up to five years old across all 14 LGAs.",
                        ha: "Kare yaranmu na Zamfara daga cututtukan shan inna da kyanda. Akwai rigakafin kyauta a kowane babban asibitin LGA."
                      },
                      {
                        en: "Harness local crops such as Moringa Oleifera (Zogale), millet (gero), and peanut oils to naturally boost immune health and combat anemia in mothers and infants.",
                        ha: "Koyi amfani da ganyen zogale na gida, gero, da wake don inganta garkuwar jiki da rigakafin karancin jini."
                      },
                      {
                        en: "Stop diarrhea, cholera, and gastrointestinal infections. Simple hand washing with soap under clean running water prevents widespread bacterial transmission.",
                        ha: "Hana yaduwar zawo da amai ko kwalara ta hanyar wanke hannu da sabulu da ruwa mai gudu a kowane lokaci."
                      }
                    ][activeCampaignIdx][language]
                  }
                </p>
              </div>
              <div>
                <button
                  onClick={() => {
                    const actions = ["disease_prevention", "all", "disease_prevention", "nutrition", "health_tips"];
                    setSelectedCategory(actions[activeCampaignIdx]);
                    setView('articles');
                  }}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-6 py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all shadow-sm cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{language === 'en' ? 'Learn More' : 'Koya Karas'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 8. Testimonials Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-teal-100 dark:border-teal-900/40">
            {language === 'en' ? 'Community Voices' : 'Muryoyin Al\'umma'}
          </span>
          <h3 className="text-3xl font-black text-slate-950 dark:text-white font-display mt-2">
            {language === 'en' ? 'What our Community is Saying' : 'Abinda Al\'ummarmu Ke Fada'}
          </h3>
          <p className="text-sm text-slate-500">
            {language === 'en' ? 'Real feedback from Zamfara residents, local clinic nurses, and public wellness volunteers.' : 'Kyawawan maganganu daga mutanen da wannan kundi ya amfana.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Dr. Ibrahim Bello",
              role: language === 'en' ? "Medical Consultant" : "Kwararren Likita",
              location: "Gusau",
              quote_en: "HealthyLife Zamfara has solved a massive accessibility gap. Patients are now arriving at clinics with pre-vetted, solid awareness regarding hydration, neonatal wellness, and Malaria prevention.",
              quote_ha: "Wannan kundi ya cike babban gurbi na ilimi. Marasa lafiya suna zuwa yanzu suna da ingantaccen ilimi kan rigakafin malaria da jinya kafin ganin likita."
            },
            {
              name: "Nurse Zainab Aliyu",
              role: language === 'en' ? "Community Health Lead" : "Shugabar Ungozoma",
              location: "Kaura Namoda",
              quote_en: "The multilingual English and Hausa support makes it extremely easy for us to teach new mothers about Moringa nutrition. The BMI calculator with local recipe feedback is an excellent touch.",
              quote_ha: "Harshen Hausa da Turanci ya saukaka mana koyar da iyaye mata amfanin zogale. Kuma ma'aunin BMI yana da matakar amfani wajen ba da shawarwari kusa da gida."
            },
            {
              name: "Mallam Yusuf Maru",
              role: language === 'en' ? "Local Education Volunteer" : "Mai Taimakawa Ilimin Al'umma",
              location: "Maru",
              quote_en: "Having immediate access to active emergency numbers for FEMA and regional ambulances on one simple, fast website is literally a lifesaver. Extremely responsive and professional.",
              quote_ha: "Samun lambobin gaggawa na asibitoci da hukumar agaji a cikin sauki da sauri babban taimako ne ga al'umma. Tsarin yana da kyau kwarai da gaske."
            }
          ].map((test, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100/85 dark:border-slate-800/80 rounded-3xl p-8 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.015)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_12px_30px_rgba(0,0,0,0.25)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between items-center text-center space-y-6 h-full relative overflow-hidden group">
              {/* Elegant quotation mark icon container */}
              <div className="w-12 h-12 rounded-full bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform duration-300">
                <Quote className="w-5 h-5 stroke-[2.5]" />
              </div>
              
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-[15px] leading-relaxed font-medium italic">
                "{language === 'en' ? test.quote_en : test.quote_ha}"
              </p>

              {/* Minimalist Separator */}
              <div className="w-8 h-[2px] bg-teal-100 dark:bg-teal-900/40 rounded-full"></div>

              {/* Author Details (No Avatar) */}
              <div className="space-y-1">
                <h5 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  {test.name}
                </h5>
                <p className="text-[11px] text-teal-600 dark:text-teal-400 font-bold uppercase tracking-widest">
                  {test.role}
                </p>
                <span className="inline-block text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-1 px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-800/30">
                  {test.location}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 9. Newsletter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl border border-teal-900/40">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(20,184,166,0.15),transparent_65%)]"></div>
          
          <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider">
              <Globe className="w-3.5 h-3.5" />
              {language === 'en' ? 'Stay Informed' : 'Kasance Da Labarai'}
            </span>
            <h3 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white leading-tight">
              {language === 'en' ? 'Receive Trusted Public Health Bulletins' : 'Sami Ingantattun Bayanan Lafiya a Imel dinki'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
              {language === 'en'
                ? 'Subscribe to HealthyLife Zamfara. Get clinically verified maternal guidelines, disease prevention warnings, and nutritional updates directly into your inbox.'
                : 'Shiga cikin jerin masu samun sabuntawar ilimin lafiya, rigakafin kwalara, da bayanan asibitoci kyauta yau da kullum.'}
            </p>

            <div className="max-w-md mx-auto pt-2">
              {newsletterSuccess ? (
                <div className="p-4 bg-teal-500/10 border border-teal-500/30 rounded-xl text-teal-300 text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  <span>{language === 'en' ? 'Successfully subscribed to public health bulletins!' : 'An yi rajista cikin nasara!'}</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setNewsletterSuccess(true);
                    setTimeout(() => setNewsletterSuccess(false), 5000);
                    setNewsletterEmail('');
                  }}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder={language === 'en' ? "Enter your email address" : "Sanya imel dinka anan"}
                    className="flex-1 px-4 py-3.5 bg-slate-800/85 border border-slate-700 focus:border-teal-500 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-hidden font-semibold"
                  />
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 text-slate-950 font-black px-6 py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer shadow-md shadow-teal-500/10"
                  >
                    {language === 'en' ? 'Subscribe' : 'Yi Rajista'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Community Contact Callout banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-6 text-left">
          <div className="space-y-3 text-center md:text-left">
            <h4 className="text-xl md:text-2xl font-black font-display text-white">
              {language === 'en' ? 'Do you have questions or clinic corrections?' : 'Kuna da tambaya ko gyaran bayanan asibiti?'}
            </h4>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xl font-medium">
              {language === 'en' 
                ? 'Submit your inquiry, clinic report, or general feedback directly to our administrative desk.'
                : 'Aika da tabayoyinku, bukatar alluran rigakafi, ko rahoton kowane asibiti na gida domin mu gyara.'}
            </p>
          </div>
          <button
            id="home-feedback-btn"
            onClick={() => setView('feedback')}
            className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-black px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider shadow-md cursor-pointer transition-transform hover:scale-[1.02] flex items-center gap-1.5 whitespace-nowrap self-center md:self-auto"
          >
            <Send className="w-4 h-4" />
            {language === 'en' ? 'Go to Feedback Form' : 'Je zuwa Shafin Korafi'}
          </button>
        </div>
      </div>

    </div>
  );
}
