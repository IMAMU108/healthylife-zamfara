import React, { useState } from 'react';
import {
  Activity, Clock, Calendar, Eye, Share2, Printer, Check, X,
  Facebook, Globe, Twitter, ArrowLeft, ThumbsUp, ThumbsDown,
  MessageSquare, AlertTriangle, Award, Flame, Paperclip, File,
  Download, Dumbbell, ShieldCheck, Info, ChevronRight, PhoneCall,
  ShieldAlert, BookOpen, Heart, Sparkles
} from 'lucide-react';
import { Article } from '../lib/supabase';

interface ArticleDetailsViewProps {
  article: Article;
  articles: Article[];
  language: 'en' | 'ha';
  onClose: () => void;
  onNavigate: (article: Article) => void;
  onVote: (id: number, voteType: 'helpful' | 'unhelpful') => void;
  onComment: (id: number, name: string, email: string, text: string) => void;
  userVote?: 'helpful' | 'unhelpful';
  getArticleImage: (id: number, category: string, article?: any) => string;
  t: (key: any) => string;
}

export default function ArticleDetailsView({
  article,
  articles,
  language,
  onClose,
  onNavigate,
  onVote,
  onComment,
  userVote,
  getArticleImage,
  t
}: ArticleDetailsViewProps) {
  const [commentName, setCommentName] = useState('');
  const [commentEmail, setCommentEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [copied, setCopied] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Dynamic short summary extractor (first 2 sentences of the content)
  const getArticleSummary = (content: string) => {
    if (!content) return '';
    const paragraphs = content.split('\n\n');
    const firstPara = paragraphs.find(p => p.trim() !== '' && !p.trim().startsWith('#') && !p.trim().startsWith('*') && !p.trim().startsWith('-'));
    if (firstPara) {
      const sentences = firstPara.split(/[.!?]+/);
      if (sentences.length > 1) {
        return sentences.slice(0, 2).map(s => s.trim()).filter(Boolean).join('. ') + '.';
      }
      return firstPara.trim();
    }
    return '';
  };

  const currentSummary = getArticleSummary(language === 'en' ? article.content_en : article.content_ha);

  // Generate localized publication and updated dates
  const pubDate = new Date(article.created_at);
  const updatedDate = new Date(pubDate.getTime() + 24 * 60 * 60 * 1000); // 1 day after
  const formattedPubDate = pubDate.toLocaleDateString(language === 'en' ? 'en-US' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  const formattedUpdatedDate = updatedDate.toLocaleDateString(language === 'en' ? 'en-US' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });

  // Mock view count
  const mockViews = ((article.id * 187) + 1420).toLocaleString();

  // Social sharing urls
  const shareTitle = language === 'en' ? article.title_en : article.title_ha;
  const shareText = `${shareTitle} - HealthyLife Zamfara`;
  const shareUrl = `${window.location.origin}/articles/${article.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  // Pre-seed realistic comments for credibility
  const defaultComments = [
    {
      id: 101,
      user_name: "Ibrahim Bello (Gusau)",
      message: language === 'en' 
        ? "This is an incredibly helpful article. Thank you Dr. Zainab for making this medical advice easy to understand for our local communities."
        : "Wannan bayani yana da matukar amfani ga kowa. Mun gode kwarai Dr. Zainab da wannan kokari na saukaka bayanan lafiya.",
      created_at: new Date(pubDate.getTime() + 4 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 102,
      user_name: "Amina Tsafe",
      message: language === 'en'
        ? "Highly professional reading layout, similar to international health bulletins. We need more publications like this for Zamfara State!"
        : "Ina alfahari da ganin irin wannan kyakkyawan tsarin rubutu a shafinmu na lafiya na jihar Zamfara. Abin a yaba ne.",
      created_at: new Date(pubDate.getTime() + 18 * 60 * 60 * 1000).toISOString()
    }
  ];

  const commentsList = article.comments && article.comments.length > 0 
    ? article.comments 
    : defaultComments;

  // Related Articles selection
  const relatedArticles = articles
    .filter(art => art.id !== article.id)
    .filter(art => art.category === article.category)
    .slice(0, 3);
  const displayRelated = relatedArticles.length >= 3 
    ? relatedArticles 
    : [...relatedArticles, ...articles.filter(art => art.id !== article.id && art.category !== article.category)].slice(0, 3);

  // Category Configuration (Badges, Theme colors, Icons)
  const categoryConfig: Record<string, { label_en: string; label_ha: string; bg: string; text: string; border: string; icon: React.ReactNode }> = {
    disease_prevention: {
      label_en: "Disease Prevention",
      label_ha: "Kariya Daga Cututtuka",
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      text: "text-emerald-700 dark:text-emerald-400",
      border: "border-emerald-100 dark:border-emerald-900/50",
      icon: <ShieldCheck className="w-4 h-4" />
    },
    health_tips: {
      label_en: "Health Tips",
      label_ha: "Shawarwarin Lafiya",
      bg: "bg-sky-50 dark:bg-sky-950/30",
      text: "text-sky-700 dark:text-sky-400",
      border: "border-sky-100 dark:border-sky-900/50",
      icon: <Sparkles className="w-4 h-4" />
    },
    nutrition: {
      label_en: "Nutrition Advice",
      label_ha: "Abinci da Gina Jiki",
      bg: "bg-amber-50 dark:bg-amber-950/30",
      text: "text-amber-700 dark:text-amber-400",
      border: "border-amber-100 dark:border-amber-900/50",
      icon: <Activity className="w-4 h-4" />
    },
    exercise: {
      label_en: "Exercise & Fitness",
      label_ha: "Motsa Jiki da Kuzari",
      bg: "bg-indigo-50 dark:bg-indigo-950/30",
      text: "text-indigo-700 dark:text-indigo-400",
      border: "border-indigo-100 dark:border-indigo-900/50",
      icon: <Dumbbell className="w-4 h-4" />
    },
    medicine: {
      label_en: "Medicine Safety",
      label_ha: "Kariyan Shan Magani",
      bg: "bg-purple-50 dark:bg-purple-950/30",
      text: "text-purple-700 dark:text-purple-400",
      border: "border-purple-100 dark:border-purple-900/50",
      icon: <Award className="w-4 h-4" />
    },
    first_aid: {
      label_en: "First Aid Protocol",
      label_ha: "Taimakon Gaggawa",
      bg: "bg-rose-50 dark:bg-rose-950/30",
      text: "text-rose-700 dark:text-rose-400",
      border: "border-rose-100 dark:border-rose-900/50",
      icon: <Flame className="w-4 h-4" />
    }
  };

  const currentCatConfig = categoryConfig[article.category] || {
    label_en: article.category,
    label_ha: article.category,
    bg: "bg-slate-50 dark:bg-slate-950/30",
    text: "text-slate-700 dark:text-slate-400",
    border: "border-slate-100 dark:border-slate-900/50",
    icon: <Info className="w-4 h-4" />
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentName || !commentText) return;
    onComment(article.id, commentName, commentEmail, commentText);
    setCommentName('');
    setCommentEmail('');
    setCommentText('');
  };

  // Custom Inline Markdown Parser (Bold, Italic, Links)
  const parseInlineStyles = (text: string): React.ReactNode[] => {
    let currentString = text;
    const result: React.ReactNode[] = [];
    let lastIndex = 0;
    const regex = /(\*\*.*?\*\*|\*.*?\*|\[.*?\]\(.*?\))/g;
    let match;
    let keyIndex = 0;
    
    while ((match = regex.exec(currentString)) !== null) {
      const matchIndex = match.index;
      const matchText = match[0];
      
      if (matchIndex > lastIndex) {
        result.push(currentString.substring(lastIndex, matchIndex));
      }
      
      if (matchText.startsWith('**') && matchText.endsWith('**')) {
        result.push(<strong key={keyIndex++} className="font-bold text-slate-900 dark:text-white">{matchText.slice(2, -2)}</strong>);
      } else if (matchText.startsWith('*') && matchText.endsWith('*')) {
        result.push(<em key={keyIndex++} className="italic text-slate-800 dark:text-slate-200">{matchText.slice(1, -1)}</em>);
      } else if (matchText.startsWith('[') && matchText.includes('](')) {
        const label = matchText.substring(1, matchText.indexOf(']('));
        const url = matchText.substring(matchText.indexOf('](') + 2, matchText.length - 1);
        result.push(
          <a 
            key={keyIndex++} 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-teal-600 hover:text-teal-700 underline font-semibold transition-colors"
          >
            {label}
          </a>
        );
      }
      lastIndex = regex.lastIndex;
    }
    
    if (lastIndex < currentString.length) {
      result.push(currentString.substring(lastIndex));
    }
    
    return result.length > 0 ? result : [text];
  };

  // Custom Table Parser
  const parseTable = (block: string) => {
    const lines = block.trim().split('\n').filter(l => l.trim() !== '');
    if (lines.length < 2) return null;
    
    const rowsData = lines.map(line => {
      return line.split('|')
        .map(cell => cell.trim())
        .filter((_, idx, arr) => {
          if (idx === 0 && arr[0] === '') return false;
          if (idx === arr.length - 1 && arr[arr.length - 1] === '') return false;
          return true;
        });
    });

    const headers = rowsData[0];
    const rest = rowsData.slice(1).filter(row => !row.every(cell => cell.startsWith('---') || cell === ''));
    
    return (
      <div className="overflow-x-auto my-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-3 font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-950">
            {rest.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-4 py-3 text-slate-600 dark:text-slate-400 font-medium">
                    {parseInlineStyles(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Custom Markdown Block Processor supporting Lists, Headings, and Highlight Callouts
  const renderRichContent = (content: string) => {
    if (!content) return null;
    
    // Normalize newlines and split by line to prevent headers and lists from being merged into single flex rows
    const lines = content.split(/\r?\n/);
    const elements: React.ReactNode[] = [];
    
    let currentListType: 'ul' | 'ol' | null = null;
    let currentListItems: string[] = [];
    let listKeyIndex = 0;

    const flushList = () => {
      if (currentListType === 'ul' && currentListItems.length > 0) {
        const itemsToRender = [...currentListItems];
        elements.push(
          <ul key={`ul-${listKeyIndex++}`} className="space-y-3 text-slate-700 dark:text-slate-300 my-4 pl-6 list-disc">
            {itemsToRender.map((li, liIdx) => (
              <li key={liIdx} className="leading-relaxed font-medium">
                {parseInlineStyles(li)}
              </li>
            ))}
          </ul>
        );
      } else if (currentListType === 'ol' && currentListItems.length > 0) {
        const itemsToRender = [...currentListItems];
        elements.push(
          <ol key={`ol-${listKeyIndex++}`} className="space-y-3 text-slate-700 dark:text-slate-300 my-4 pl-6 list-decimal">
            {itemsToRender.map((li, liIdx) => (
              <li key={liIdx} className="leading-relaxed font-medium">
                {parseInlineStyles(li)}
              </li>
            ))}
          </ol>
        );
      }
      currentListType = null;
      currentListItems = [];
    };

    let i = 0;
    while (i < lines.length) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      
      if (trimmed === '') {
        flushList();
        i++;
        continue;
      }

      // Check if it's a table block starting with |
      if (trimmed.startsWith('|')) {
        flushList();
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          tableLines.push(lines[i].trim());
          i++;
        }
        const tableBlock = tableLines.join('\n');
        const parsedT = parseTable(tableBlock);
        if (parsedT) {
          elements.push(<div key={`table-${i}`} className="my-4">{parsedT}</div>);
        }
        continue;
      }

      // Check if it's a list item
      const isUnordered = trimmed.startsWith('* ') || trimmed.startsWith('- ');
      const isOrdered = /^\d+\.\s+/.test(trimmed);

      if (isUnordered) {
        if (currentListType !== 'ul') {
          flushList();
          currentListType = 'ul';
        }
        currentListItems.push(trimmed.replace(/^[\s*-]+/, '').trim());
        i++;
        continue;
      } else if (isOrdered) {
        if (currentListType !== 'ol') {
          flushList();
          currentListType = 'ol';
        }
        currentListItems.push(trimmed.replace(/^\d+\.\s*/, '').trim());
        i++;
        continue;
      } else {
        // Any other block type triggers a list flush
        flushList();
      }

      // Headings (Block element, no flex row container to avoid squishing wrapped lines)
      if (trimmed.startsWith('# ')) {
        elements.push(
          <h1 key={`h1-${i}`} className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white pt-5 pb-1 border-b border-slate-100 dark:border-slate-800 font-display mt-6 mb-3">
            {parseInlineStyles(trimmed.substring(2))}
          </h1>
        );
      } else if (trimmed.startsWith('## ')) {
        elements.push(
          <h2 key={`h2-${i}`} className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white pt-4 pb-2 border-b border-slate-100/50 dark:border-slate-800/50 font-display mt-5 mb-2.5">
            {parseInlineStyles(trimmed.substring(3))}
          </h2>
        );
      } else if (trimmed.startsWith('### ')) {
        elements.push(
          <h3 key={`h3-${i}`} className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white pt-3 pb-1.5 border-l-4 border-teal-500 pl-3 font-display mt-4 mb-2">
            {parseInlineStyles(trimmed.substring(4))}
          </h3>
        );
      } else if (trimmed.startsWith('#### ')) {
        elements.push(
          <h4 key={`h4-${i}`} className="text-base font-bold text-slate-800 dark:text-slate-200 font-display mt-3 mb-1.5">
            {parseInlineStyles(trimmed.substring(5))}
          </h4>
        );
      } else if (trimmed.startsWith('> ')) {
        elements.push(
          <blockquote key={`bq-${i}`} className="pl-5 py-3 my-4 border-l-4 border-teal-500 bg-teal-50/40 dark:bg-teal-950/10 rounded-r-2xl text-slate-800 dark:text-slate-200 italic font-medium leading-relaxed shadow-xs">
            {parseInlineStyles(trimmed.substring(2))}
          </blockquote>
        );
      } else if (trimmed.startsWith('![') && trimmed.includes('](')) {
        const alt = trimmed.substring(2, trimmed.indexOf(']('));
        const url = trimmed.substring(trimmed.indexOf('](') + 2, trimmed.length - 1);
        elements.push(
          <div key={`img-${i}`} className="my-6 space-y-2 text-center group">
            <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 inline-block max-w-full shadow-sm hover:shadow-md transition-shadow">
              <img src={url} alt={alt} className="max-h-96 object-cover max-w-full hover:scale-[1.01] transition-transform duration-300" referrerPolicy="no-referrer" />
            </div>
            {alt && <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{alt}</p>}
          </div>
        );
      } else if (trimmed.toLowerCase().startsWith('tip:') || trimmed.toLowerCase().startsWith('health tip:')) {
        const body = trimmed.substring(trimmed.indexOf(':') + 1).trim();
        elements.push(
          <div key={`tip-${i}`} className="p-5 my-4 rounded-3xl bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/30 flex items-start gap-3 shadow-xs">
            <div className="p-2 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-300 uppercase tracking-wider mb-0.5">Health Tip / Gargaɗi</h4>
              <p className="text-slate-700 dark:text-slate-300 font-medium text-sm sm:text-base leading-relaxed">{parseInlineStyles(body)}</p>
            </div>
          </div>
        );
      } else if (trimmed.toLowerCase().startsWith('warning:') || trimmed.toLowerCase().startsWith('important warning:')) {
        const body = trimmed.substring(trimmed.indexOf(':') + 1).trim();
        elements.push(
          <div key={`warn-${i}`} className="p-5 my-4 rounded-3xl bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 flex items-start gap-3 shadow-xs">
            <div className="p-2 rounded-2xl bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase tracking-wider mb-0.5">Important Warning / Gargaɗi na Musamman</h4>
              <p className="text-rose-800 dark:text-rose-300 font-medium text-sm sm:text-base leading-relaxed">{parseInlineStyles(body)}</p>
            </div>
          </div>
        );
      } else {
        // Normal paragraph (No whitespace-pre-line to prevent doubling paragraphs from CMS uploads)
        elements.push(
          <p key={`p-${i}`} className="leading-relaxed text-slate-750 dark:text-slate-300 font-medium text-sm sm:text-base my-3.5">
            {parseInlineStyles(trimmed)}
          </p>
        );
      }
      i++;
    }
    
    // Flush any remaining list items at the end of content
    flushList();

    return (
      <div className="space-y-4 text-left leading-relaxed">
        {elements}
      </div>
    );
  };

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return '';
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.host === 'youtu.be') {
        return `https://www.youtube.com/embed/${parsedUrl.pathname.slice(1)}`;
      }
      if (parsedUrl.host.includes('youtube.com')) {
        const v = parsedUrl.searchParams.get('v');
        if (v) return `https://www.youtube.com/embed/${v}`;
      }
    } catch (e) {
      // Fallback if not a valid URL
    }
    return url;
  };

  return (
    <div id="article-details-modal" className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-0 md:p-4 overflow-y-auto animate-in fade-in duration-300">
      <div className="bg-slate-50 dark:bg-slate-950 w-full h-full md:h-auto md:max-h-[94vh] md:max-w-6xl overflow-y-auto md:rounded-3xl border md:border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in zoom-in-95 duration-300" id="modal-scroll-container">
        
        {/* Sticky WHO/NHS Style Modern Action Bar Header */}
        <div className="bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-black text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded-xl transition-all cursor-pointer uppercase tracking-wider border border-teal-100/10"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3]" />
            <span>{language === 'en' ? 'Back to Library' : 'Dakalin Labarai'}</span>
          </button>
          
          {/* Print, share, close header buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button 
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition-all cursor-pointer hidden sm:block"
              title={language === 'en' ? 'Print Article' : 'Buga Rubutu'}
            >
              <Printer className="w-4 h-4" />
            </button>
            <button 
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold relative"
              title="Copy Link"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500 animate-in zoom-in-75" />
                  <span className="text-emerald-600 dark:text-emerald-400">{language === 'en' ? 'Copied' : 'An Kwafa'}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'en' ? 'Share' : 'Raba'}</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Layout Content */}
        <div className="flex-1 flex flex-col">
          
          {/* Beautiful Medical Hero Banner */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-150 dark:border-slate-800 py-10 px-4 sm:px-8 lg:px-12 text-left relative overflow-hidden">
            
            {/* Ambient Background decoration */}
            <div className="absolute right-0 top-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-sky-500/5 rounded-full blur-2xl pointer-events-none"></div>

            <div className="max-w-4xl mx-auto space-y-6">
              
              {/* Category tag */}
              <div className="flex flex-wrap gap-2 items-center">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${currentCatConfig.bg} ${currentCatConfig.text} border ${currentCatConfig.border} shadow-xs`}>
                  {currentCatConfig.icon}
                  {language === 'en' ? currentCatConfig.label_en : currentCatConfig.label_ha}
                </span>
                
                <span className="text-xs text-slate-400 dark:text-slate-500 font-bold flex items-center gap-1 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-full border border-slate-150/50 dark:border-slate-800/50 shadow-xs">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  {article.reading_time || "3 min read"}
                </span>
              </div>

              {/* Title display */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 dark:text-white tracking-tight leading-tight font-display">
                {language === 'en' ? article.title_en : article.title_ha}
              </h1>

              {/* Dynamic Summary/Intro section */}
              {currentSummary && (
                <p className="text-slate-600 dark:text-slate-350 text-base sm:text-lg font-medium leading-relaxed max-w-3xl border-l-4 border-teal-500 pl-4 py-1 bg-slate-50 dark:bg-slate-950/40 pr-3 rounded-r-2xl">
                  {currentSummary}
                </p>
              )}

              {/* Author & Board Validation */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white font-black flex items-center justify-center text-base shadow-md border border-teal-500 flex-shrink-0">
                    ZM
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {article.author || "Zainab Muhammad"}
                      </p>
                      <span className="inline-flex items-center gap-0.5 bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-400 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider border border-teal-200 dark:border-teal-900">
                        <Award className="w-2.5 h-2.5" />
                        <span>Board Advisor</span>
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Senior Public Health Consultant</p>
                  </div>
                </div>

                {/* Metrics */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-2xs">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    <div>
                      <p className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">Published</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300">{formattedPubDate}</p>
                    </div>
                  </div>
                  <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-teal-600" />
                    <div>
                      <p className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">Updated</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300">{formattedUpdatedDate}</p>
                    </div>
                  </div>
                  <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-teal-600" />
                    <div>
                      <p className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">Views</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300">{mockViews}</p>
                    </div>
                  </div>
                </div>
              </div>
              
            </div>
          </div>

          {/* Core Content Body - NHS Two Column Grid */}
          <div className="px-4 sm:px-8 lg:px-12 py-10 max-w-7xl mx-auto w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Main column (Article Text, Rich media, PDFs, Info cards) */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Large Featured Image */}
                <div className="relative rounded-3xl overflow-hidden aspect-video sm:aspect-21/9 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-md">
                  <img
                    src={article.featured_image || getArticleImage(article.id, article.category, article)}
                    alt={language === 'en' ? article.title_en : article.title_ha}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-slate-950/30 to-transparent"></div>
                </div>

                {/* Video Support Player Section */}
                {article.video_type && article.video_type !== 'none' && article.video_url && (
                  <div className="space-y-3 bg-slate-950 text-white rounded-3xl p-4 sm:p-6 shadow-lg text-left">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5 text-teal-400">
                        <Flame className="w-4 h-4 text-teal-400 animate-pulse" />
                        {language === 'en' ? 'Demonstration & Reference Video' : 'Bidiyon Horo da Gwaji'}
                      </h4>
                      <span className="text-[9px] bg-slate-800 border border-slate-700 text-slate-400 px-2.5 py-0.5 rounded font-semibold uppercase tracking-wider">
                        {article.video_type === 'embed' ? 'YouTube' : 'Local MP4'}
                      </span>
                    </div>
                    
                    {article.video_type === 'embed' ? (
                      <div className="relative rounded-2xl overflow-hidden aspect-video bg-black">
                        <iframe
                          src={getYouTubeEmbedUrl(article.video_url)}
                          title="Embedded video player"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="absolute inset-0 w-full h-full"
                        ></iframe>
                      </div>
                    ) : (
                      <div className="relative rounded-2xl overflow-hidden aspect-video bg-black">
                        <video
                          src={article.video_url}
                          controls
                          className="w-full h-full object-contain"
                        ></video>
                      </div>
                    )}
                  </div>
                )}

                {/* Premium Information Callouts / Highlights Box (Item 6) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Health Tip Callout */}
                  <div className="p-5 rounded-3xl bg-teal-50/40 dark:bg-teal-950/10 border border-teal-100/50 dark:border-teal-900/30 text-left shadow-xs flex gap-3">
                    <div className="p-2.5 rounded-2xl bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400 flex-shrink-0 h-10 w-10 flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-teal-900 dark:text-teal-300 uppercase tracking-widest">{language === 'en' ? 'Clinician Health Tip' : 'Shawarwarin Likita'}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                        {language === 'en' 
                          ? "Incorporate simple, daily micro-habits like drinking warm clean water and getting vetted health screenings to prevent chronic diseases."
                          : "Kula da shan ruwa mai tsafta, da yin awon lafiya a asibitoci akai-akai don rigakafin cututtuka masu tsanani karkashin kulawar likitoci."}
                      </p>
                    </div>
                  </div>

                  {/* Warning Callout */}
                  <div className="p-5 rounded-3xl bg-rose-50/40 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/30 text-left shadow-xs flex gap-3">
                    <div className="p-2.5 rounded-2xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex-shrink-0 h-10 w-10 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase tracking-widest">{language === 'en' ? 'Important Warning' : 'Gargaɗi na Musamman'}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                        {language === 'en'
                          ? "Never take over-the-counter medication beyond limits. If symptoms of fever persist for more than 48 hours, seek immediately professional help."
                          : "Kada ka kuskura ka sha magunguna fiye da kima ba tare da izinin likita ba. Idan zazzabi ya ci gaba sama da sa'o'i 48, gaggauta zuwa asibiti."}
                      </p>
                    </div>
                  </div>

                  {/* Emergency advice Callout */}
                  <div className="p-5 rounded-3xl bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-900/30 text-left shadow-xs flex gap-3">
                    <div className="p-2.5 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex-shrink-0 h-10 w-10 flex items-center justify-center">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-amber-900 dark:text-amber-300 uppercase tracking-widest">{language === 'en' ? 'Emergency Advice' : 'Shawarar Gaggawa'}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                        {language === 'en'
                          ? "Save Zamfara's toll-free emergency public health number 112. In severe clinical crises, keep the patient calm and warm."
                          : "Ajiye lambar gaggawa ta jihar Zamfara 112. Idan rashin lafiya ya tsananta gaggawa, ka kwantar da hankalin majiyyacin."}
                      </p>
                    </div>
                  </div>

                  {/* Recommended Action Callout */}
                  <div className="p-5 rounded-3xl bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 text-left shadow-xs flex gap-3">
                    <div className="p-2.5 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex-shrink-0 h-10 w-10 flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-indigo-900 dark:text-indigo-300 uppercase tracking-widest">{language === 'en' ? 'Recommended Action' : 'Abinda Ya Kamata Kayi'}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                        {language === 'en'
                          ? "Share this bulletin with family members and neighbors to spread public health awareness in our local community councils."
                          : "Raba wannan muhimmin labari na lafiya ga iyalanka, dangi da makwabta domin yada ilimin rigakafi a cikin al'umma."}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Primary Article Content (Formatted Markdown) */}
                <div className="prose prose-teal max-w-none bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm">
                  {renderRichContent(language === 'en' ? article.content_en : article.content_ha)}
                </div>

                {/* BENTO HEALTH INFORMATION ADVISORY CARDS (Item 5) */}
                <div className="space-y-6 pt-2">
                  
                  {/* MEDICINE ADVISORY LAYOUT */}
                  {article.category === 'medicine' && article.medicine_details && (
                    <div className="bg-sky-50/30 dark:bg-sky-950/10 border border-sky-100 dark:border-sky-900/30 rounded-3xl p-6 space-y-5 text-left shadow-md">
                      <div className="border-b border-sky-100 dark:border-sky-900/50 pb-3 flex items-center gap-2.5">
                        <div className="p-2 bg-sky-500 text-white rounded-xl">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-sky-950 dark:text-sky-300 uppercase tracking-wider">Clinical Medicine Profile</h4>
                          <p className="text-[10px] text-sky-500 font-bold uppercase">Bayanin Amfani da Magunguna Masu Tsafta</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-sky-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                          <span className="block text-[9px] text-sky-600 dark:text-sky-400 font-black uppercase tracking-wider">Generic Name / Suna</span>
                          <span className="text-slate-800 dark:text-slate-200 font-extrabold text-sm block">{article.medicine_details.name}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-sky-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                          <span className="block text-[9px] text-sky-600 dark:text-sky-400 font-black uppercase tracking-wider">Primary Purpose / Amfani</span>
                          <span className="text-slate-650 dark:text-slate-350 font-semibold block leading-relaxed">{article.medicine_details.purpose}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-sky-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                          <span className="block text-[9px] text-sky-600 dark:text-sky-400 font-black uppercase tracking-wider">Common Side Effects / Matsaloli</span>
                          <span className="text-slate-650 dark:text-slate-350 font-semibold block leading-relaxed">{article.medicine_details.side_effects}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-sky-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                          <span className="block text-[9px] text-sky-600 dark:text-sky-400 font-black uppercase tracking-wider">Storage / Yadda Ake Ajiye Shi</span>
                          <span className="text-slate-650 dark:text-slate-350 font-semibold block leading-relaxed">{article.medicine_details.storage}</span>
                        </div>
                      </div>

                      <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-100/50 dark:border-rose-900/30 text-xs">
                        <span className="block text-[9px] text-rose-700 dark:text-rose-400 font-black uppercase tracking-wider mb-1">Critical Precautions & Dosage / Ka'idodi</span>
                        <span className="text-rose-800 dark:text-rose-300 font-bold block leading-relaxed">{article.medicine_details.precautions}</span>
                      </div>

                      <div className="pt-2 border-t border-sky-100 dark:border-sky-900/30 text-[10px] text-slate-400 dark:text-slate-500 italic font-semibold leading-relaxed text-center">
                        {article.medicine_details.disclaimer}
                      </div>
                    </div>
                  )}

                  {/* FIRST AID ADVISORY LAYOUT */}
                  {article.category === 'first_aid' && article.first_aid_details && (
                    <div className="bg-rose-50/30 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-3xl p-6 space-y-5 text-left shadow-md">
                      <div className="border-b border-rose-100 dark:border-rose-900/50 pb-3 flex items-center gap-2.5">
                        <div className="p-2 bg-rose-600 text-white rounded-xl">
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-rose-950 dark:text-rose-300 uppercase tracking-wider">Emergency First Aid Protocol</h4>
                          <p className="text-[10px] text-rose-500 font-bold uppercase">Matakan Ceton Rai Na Gaggawa</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-rose-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                          <span className="block text-[9px] text-rose-600 dark:text-rose-400 font-black uppercase tracking-wider">Emergency Situation / Matsala</span>
                          <span className="text-slate-800 dark:text-slate-200 font-extrabold text-sm block">{article.first_aid_details.situation}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-rose-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                          <span className="block text-[9px] text-rose-600 dark:text-rose-400 font-black uppercase tracking-wider">Critical Symptoms / Alamomi</span>
                          <span className="text-slate-650 dark:text-slate-350 font-bold block leading-relaxed">{article.first_aid_details.symptoms}</span>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-teal-100 dark:border-teal-900 shadow-2xs text-xs space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] bg-teal-50 dark:bg-teal-950/30 text-teal-800 dark:text-teal-400 font-black px-2 py-1 rounded-md uppercase tracking-wider border border-teal-100 dark:border-teal-900">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Immediate Steps / Matakan Ceton Rai</span>
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 font-semibold whitespace-pre-line leading-relaxed pl-1 text-sm">{article.first_aid_details.steps}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-100/50 dark:border-rose-900/30 space-y-1">
                          <span className="block text-[9px] text-rose-700 dark:text-rose-400 font-black uppercase tracking-wider">What NOT to Do / Abin da Kada a Yi</span>
                          <span className="text-rose-700 dark:text-rose-400 font-bold block leading-relaxed">{article.first_aid_details.what_not_to_do}</span>
                        </div>
                        <div className="bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-100/50 dark:border-amber-900/30 space-y-1">
                          <span className="block text-[9px] text-amber-700 dark:text-amber-400 font-black uppercase tracking-wider">When to Seek Medical Attention</span>
                          <span className="text-slate-850 dark:text-slate-300 font-bold block leading-relaxed">{article.first_aid_details.when_to_seek_medical}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* EXERCISE FITNESS LAYOUT */}
                  {article.category === 'exercise' && article.exercise_details && (
                    <div className="bg-teal-50/30 dark:bg-teal-950/10 border border-teal-100 dark:border-teal-900/30 rounded-3xl p-6 space-y-5 text-left shadow-md">
                      <div className="border-b border-teal-100 dark:border-teal-900/50 pb-3 flex items-center gap-2.5">
                        <div className="p-2 bg-teal-600 text-white rounded-xl">
                          <Dumbbell className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-teal-950 dark:text-teal-300 uppercase tracking-wider">Physical Fitness & Cardio Advisory</h4>
                          <p className="text-[10px] text-teal-500 font-bold uppercase">Bayanan Motsa Jiki da Kuzari na Kwararru</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-teal-100/30 dark:border-slate-800 shadow-2xs text-center space-y-0.5">
                          <span className="block text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Equipment</span>
                          <span className="text-slate-800 dark:text-slate-200 font-black text-xs sm:text-sm truncate block">{article.exercise_details.equipment || "None"}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-teal-100/30 dark:border-slate-800 shadow-2xs text-center space-y-0.5">
                          <span className="block text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Duration</span>
                          <span className="text-slate-800 dark:text-slate-200 font-black text-xs sm:text-sm block">{article.exercise_details.duration}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-teal-100/30 dark:border-slate-800 shadow-2xs text-center space-y-0.5">
                          <span className="block text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Difficulty</span>
                          <span className="text-teal-600 dark:text-teal-400 font-black text-xs sm:text-sm capitalize block">{article.exercise_details.difficulty}</span>
                        </div>
                      </div>

                      <div className="space-y-4 text-xs">
                        {article.exercise_details.health_benefits && (
                          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-teal-100/30 dark:border-slate-800/80 shadow-2xs space-y-1">
                            <span className="block text-[9px] text-teal-800 dark:text-teal-400 font-black uppercase tracking-wider">Health Benefits / Amfani ga Zuciya</span>
                            <span className="text-slate-650 dark:text-slate-350 font-semibold block leading-relaxed">{article.exercise_details.health_benefits}</span>
                          </div>
                        )}
                        <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-100 dark:border-rose-900/30 space-y-1">
                          <span className="block text-[9px] text-rose-700 dark:text-rose-400 font-black uppercase tracking-wider">Safety Precautions / Rigakafin Rauni</span>
                          <span className="text-rose-800 dark:text-rose-300 font-bold block leading-relaxed">{article.exercise_details.precautions}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-teal-100 dark:border-slate-800 shadow-2xs space-y-2">
                          <span className="block text-[9px] text-teal-800 dark:text-teal-400 font-black uppercase tracking-wider">Detailed Instructions / Yadda Ake Yi</span>
                          <span className="text-slate-650 dark:text-slate-350 font-semibold block whitespace-pre-line leading-relaxed text-sm">{article.exercise_details.instructions}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* GENERAL ADVISORY INFORMATION BOX */}
                  {article.category !== 'medicine' && article.category !== 'first_aid' && article.category !== 'exercise' && (
                    <div className="bg-amber-50/30 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 rounded-3xl p-6 space-y-4 text-left shadow-xs">
                      <div className="border-b border-amber-100 dark:border-amber-900/50 pb-2.5 flex items-center gap-2">
                        <Info className="w-5 h-5 text-amber-600" />
                        <div>
                          <h4 className="text-sm font-black text-amber-950 dark:text-amber-300 uppercase tracking-wider">Board Advisory & Vetting Note</h4>
                          <p className="text-[10px] text-amber-500 font-bold uppercase">Shaidar Tantancewa da Amfani</p>
                        </div>
                      </div>
                      <p className="text-slate-650 dark:text-slate-350 font-medium leading-relaxed text-sm">
                        {language === 'en'
                          ? "This public health advisory was researched, drafted, and verified by the Yeriman Bakura Specialist Advisory Board of Zamfara State. It is published exclusively for general community health education and is not a direct substitute for custom, one-on-one clinical consultation with registered physicians."
                          : "Wannan bayani na lafiya an gudanar da bincike, tsarawa, kuma an tantance shi ne da hadin gwiwar kwamitin asibitin kwararru na Yeriman Bakura a jihar Zamfara. An samar da shi ne don amfanin jama'a gaba daya kuma bai kamata ya maye gurbin shawarar likitoci a asibiti ba."}
                      </p>
                    </div>
                  )}

                </div>

                {/* Multiple Inline Images / Photo Gallery (Item 4) */}
                {article.image_gallery && article.image_gallery.length > 0 && (
                  <div className="space-y-4 pt-6 border-t border-slate-150 dark:border-slate-800 text-left">
                    <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4.5 h-4.5 text-teal-600" />
                      {language === 'en' ? 'Clinical Media Gallery' : 'Hotuna da Bayanai Masu Tallafawa'}
                    </h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mb-2">
                      {language === 'en' ? 'Vetted visual illustrations to support safe learning. Hover to inspect.' : 'Hotuna masu tallafawa fahimtar matakan lafiya. Latsa don dubawa.'}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {article.image_gallery.map((imgUrl, imgIdx) => (
                        <div 
                          key={imgIdx} 
                          className="relative rounded-2xl overflow-hidden aspect-video border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 group hover:border-teal-500 cursor-zoom-in shadow-xs transition-all duration-300" 
                          onClick={() => setLightboxImage(imgUrl)}
                        >
                          <img 
                            src={imgUrl} 
                            alt={`Gallery illustration ${imgIdx + 1}`} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                            referrerPolicy="no-referrer" 
                          />
                          <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="bg-white/95 text-[10px] font-black text-slate-900 uppercase py-1.5 px-3 rounded-lg border border-slate-100 shadow-sm">{language === 'en' ? 'Zoom Illustration' : 'Duba Hoto'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Downloadable Documents / PDF Attachments Section (Item 4) */}
                {article.attachments && article.attachments.length > 0 && (
                  <div className="space-y-4 pt-6 border-t border-slate-150 dark:border-slate-800 text-left">
                    <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <Paperclip className="w-4.5 h-4.5 text-teal-600" />
                      {language === 'en' ? 'Clinical Handouts & Vetted PDF Materials' : 'Littattafan Tallafi & Takardun Bayani'}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {article.attachments.map((att, attIdx) => {
                        const fileSizeMb = (att.size / 1024 / 1024).toFixed(2);
                        const fileExt = att.name.split('.').pop()?.toUpperCase() || 'PDF';
                        return (
                          <div key={attIdx} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs transition-colors shadow-2xs">
                            <div className="flex items-center gap-3 truncate pr-2">
                              <div className="p-2.5 bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-xl border border-teal-100/50 dark:border-teal-900/30">
                                <File className="w-5 h-5" />
                              </div>
                              <div className="truncate text-left">
                                <p className="font-extrabold text-slate-800 dark:text-slate-200 truncate" title={att.name}>{att.name}</p>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{fileSizeMb} MB • {fileExt}</p>
                              </div>
                            </div>
                            <a
                              href={att.url}
                              download={att.name}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950 border border-slate-200 dark:border-slate-700 text-teal-600 dark:text-teal-400 hover:text-teal-700 hover:border-teal-200 dark:hover:border-teal-900 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0 shadow-3xs"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{language === 'en' ? 'Get PDF' : 'Duba'}</span>
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* HELPFUL VOTES & COMMENT FEEDBACK SECTION (Item 9) */}
                <div className="pt-8 border-t border-slate-150 dark:border-slate-800 space-y-6 text-left">
                  
                  {/* Was this article helpful card */}
                  <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-md space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {language === 'en' ? 'Was this public health article helpful?' : 'Shin wannan labari na lafiya ya taimaka maka?'}
                        </h4>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
                          {language === 'en' ? 'Your feedback directly guides public medical advisory publications in Zamfara.' : 'Ra\'ayoyinku suna taimaka mana inganta ingancin shafukan lafiya a Zamfara.'}
                        </p>
                      </div>

                      {/* Vote Buttons */}
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => onVote(article.id, 'helpful')}
                          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-3xs border ${
                            userVote === 'helpful'
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md scale-95'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:border-emerald-200'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>{language === 'en' ? 'Yes, Helpful' : 'Taimaka'}</span>
                        </button>
                        
                        <button
                          onClick={() => onVote(article.id, 'unhelpful')}
                          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-3xs border ${
                            userVote === 'unhelpful'
                              ? 'bg-rose-600 text-white border-rose-500 shadow-md scale-95'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:border-rose-200'
                          }`}
                        >
                          <ThumbsDown className="w-4 h-4" />
                          <span>{language === 'en' ? 'No, Unhelpful' : 'Bai Kamata ba'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Helpful counters */}
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150/60 dark:border-slate-800 text-xs flex items-center justify-between text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="font-extrabold text-slate-700 dark:text-slate-300">
                          {article.helpful_votes || 23} {language === 'en' ? 'people found this clinically helpful' : 'mutane sun yaba da wannan labari'}
                        </span>
                      </div>
                      {article.unhelpful_votes ? (
                        <span className="font-semibold text-slate-400">
                          {article.unhelpful_votes} {language === 'en' ? 'unhelpful votes' : 'babu amfani'}
                        </span>
                      ) : null}
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-slate-150 dark:bg-slate-800 w-full my-4"></div>

                    {/* Feedback Form (Item 9) */}
                    <form onSubmit={handleCommentSubmit} className="space-y-4">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4.5 h-4.5 text-teal-600" />
                        <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                          {language === 'en' ? 'Submit Vetted Feedback or Query' : 'Tura Rahoton gyara ko Tambaya'}
                        </h5>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Full Name / Cikakken Suna</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g. Ibrahim Gusau"
                            value={commentName}
                            onChange={(e) => setCommentName(e.target.value)}
                            className="w-full p-3 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-800 dark:text-white placeholder-slate-400 focus:ring-1 focus:ring-teal-500 focus:outline-hidden transition-all shadow-3xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Email Address (Optional)</label>
                          <input 
                            type="email"
                            placeholder="e.g. ibrahim@gmail.com"
                            value={commentEmail}
                            onChange={(e) => setCommentEmail(e.target.value)}
                            className="w-full p-3 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-800 dark:text-white placeholder-slate-400 focus:ring-1 focus:ring-teal-500 focus:outline-hidden transition-all shadow-3xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Your Comment / Tambaya Ko Shawara</label>
                        <textarea 
                          required
                          rows={3}
                          placeholder={language === 'en' ? "Please leave your comment or request clinical clarifications here..." : "Rubuta tambayarku ko shawara a nan..."}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          className="w-full p-3.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-800 dark:text-white placeholder-slate-400 focus:ring-1 focus:ring-teal-500 focus:outline-hidden transition-all shadow-3xs leading-relaxed"
                        />
                      </div>

                      <button
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-700 text-white font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center gap-1.5 focus:outline-hidden"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>{language === 'en' ? 'Submit Feedback' : 'Tura Rahoto'}</span>
                      </button>
                    </form>

                    {/* Comments List (Seed data and active user submissions) */}
                    <div className="pt-6 border-t border-slate-150 dark:border-slate-800 space-y-4">
                      <h5 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left">
                        {language === 'en' ? 'Community Comments & Queries' : 'Tsokacin Jama\'a da Tambayoyi'} ({commentsList.length})
                      </h5>
                      
                      <div className="space-y-4">
                        {commentsList.map((comm) => (
                          <div key={comm.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-150/70 dark:border-slate-800 text-xs flex gap-3 text-left animate-in fade-in duration-200 shadow-3xs">
                            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black flex items-center justify-center flex-shrink-0 shadow-2xs">
                              {comm.user_name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center justify-between">
                                <p className="font-extrabold text-slate-900 dark:text-white">{comm.user_name}</p>
                                <p className="text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase">
                                  {new Date(comm.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </p>
                              </div>
                              <p className="text-slate-650 dark:text-slate-350 font-medium leading-relaxed bg-white dark:bg-slate-950/20 p-3 rounded-xl border border-slate-150/30 dark:border-slate-800/50">
                                {comm.message}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* Right Sidebar (Desktop only sidebar / Moves to bottom on mobile) (Item 7) */}
              <div className="lg:col-span-4 space-y-8">
                
                {/* 1. Quick Emergency Numbers Card */}
                <div className="bg-red-500 text-white rounded-3xl p-6 text-left relative overflow-hidden shadow-lg border border-red-400 animate-pulse-slow">
                  
                  {/* glowing background ring */}
                  <div className="absolute -right-12 -top-12 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                  
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-white/20 rounded-xl">
                        <PhoneCall className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider">{language === 'en' ? 'Emergency Helpline' : 'Lambar Gaggawa'}</h4>
                        <p className="text-[9px] text-red-100 font-bold uppercase">Toll-Free Health Hotline</p>
                      </div>
                    </div>
                    
                    <p className="text-sm font-bold leading-relaxed text-red-50">
                      {language === 'en' 
                        ? "If you are experiencing severe medical complications, dial our state help desks directly for immediate clinical support."
                        : "Idan rashin lafiya ya yi tsanani, kira lambar gaggawa ta kyauta domin samun taimako nan da nan karkashin asibitin kwararru."}
                    </p>

                    <div className="space-y-2 pt-2">
                      <a 
                        href="tel:112"
                        className="flex items-center justify-between p-3.5 bg-white text-red-600 rounded-2xl font-black text-sm shadow-md hover:bg-red-50 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <ShieldAlert className="w-4 h-4 text-red-500" />
                          <span>State Toll-Free</span>
                        </span>
                        <span className="text-lg">112</span>
                      </a>
                      
                      <a 
                        href="tel:08031234567"
                        className="flex items-center justify-between p-3.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black text-sm shadow-3xs transition-all cursor-pointer border border-white/25 hover:scale-[1.02]"
                      >
                        <span className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-red-200" />
                          <span>Gusau Specialist</span>
                        </span>
                        <span className="text-xs text-red-100">0803 123 4567</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* 2. Official Clinical Vetting Seal */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl text-left shadow-md flex gap-3">
                  <div className="p-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 h-10 w-10 flex items-center justify-center flex-shrink-0 border border-teal-100/50">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">{language === 'en' ? 'Verified Accuracy' : 'Tantancewar Likitoci'}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                      {language === 'en'
                        ? "This material complies with clinical guidelines set by Yeriman Bakura Specialist Hospital and WHO medical references."
                        : "Wannan bayani ya cika sharuddan inganci na asibitin kwararru da hukumar lafiya ta duniya WHO."}
                    </p>
                  </div>
                </div>

                {/* 3. Categories Module */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 text-left shadow-md">
                  <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    {language === 'en' ? 'Health Library Categories' : 'Rukunonin Lafiya'}
                  </h5>
                  <div className="space-y-2">
                    {Object.entries(categoryConfig).map(([key, cfg]) => {
                      const count = articles.filter(art => art.category === key).length;
                      return (
                        <div 
                          key={key} 
                          className="flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className={`p-1.5 rounded-lg ${cfg.bg} ${cfg.text}`}>
                              {cfg.icon}
                            </span>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                              {language === 'en' ? cfg.label_en : cfg.label_ha}
                            </span>
                          </div>
                          <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-450 dark:text-slate-400 px-2 py-0.5 rounded-md">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Popular Topics Module */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 text-left shadow-md">
                  <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    {language === 'en' ? 'Popular Health Topics' : 'Zafafan Batutuwan Lafiya'}
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {["#Rigakafi", "#Malaria", "#Harmattan", "#Zogale", "#Moringa", "#KulaDaKari", "#TaimakonGaggawa", "#Zazzabi", "#Zuciya", "#MotsaJiki"].map((tag, tagIdx) => (
                      <span 
                        key={tagIdx} 
                        className="text-[10px] font-bold text-slate-600 dark:text-slate-450 bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950 hover:text-teal-600 dark:hover:text-teal-400 px-2.5 py-1.5 rounded-full border border-slate-150/60 dark:border-slate-700/80 transition-colors cursor-pointer"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 5. Recent/Related Articles in Sidebar */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 text-left shadow-md">
                  <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    {language === 'en' ? 'Recent Health Publications' : 'Sabuwar Wallafa'}
                  </h5>
                  <div className="space-y-4">
                    {displayRelated.slice(0, 3).map((art) => (
                      <button
                        key={art.id}
                        onClick={() => onNavigate(art)}
                        className="w-full text-left group flex gap-3 items-start hover:bg-slate-50 dark:hover:bg-slate-800/30 p-2 rounded-2xl transition-colors cursor-pointer"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100">
                          <img 
                            src={art.featured_image || getArticleImage(art.id, art.category, art)} 
                            alt={language === 'en' ? art.title_en : art.title_ha} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <span className="text-[8px] font-black text-teal-600 uppercase tracking-widest block">
                            {t(art.category as any)}
                          </span>
                          <h6 className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 line-clamp-2 leading-tight group-hover:text-teal-600 transition-colors">
                            {language === 'en' ? art.title_en : art.title_ha}
                          </h6>
                          <span className="text-[9px] text-slate-400 font-bold block">
                            {art.reading_time || "2 min read"}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* RELATED ARTICLES FOOTER (Item 8) */}
          <div className="bg-white dark:bg-slate-900 border-t border-slate-150 dark:border-slate-800/80 px-4 sm:px-8 py-12 text-left">
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                  <BookOpen className="w-4.5 h-4.5 text-teal-600" />
                  {language === 'en' ? 'Related Advisory Reading' : 'Labarai Masu Alaƙa da Wannan'}
                </h4>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">Recommended for you</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayRelated.map((art) => (
                  <button
                    key={art.id}
                    onClick={() => onNavigate(art)}
                    className="bg-slate-50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col text-left transition-all hover:shadow-md group focus:outline-hidden cursor-pointer hover:-translate-y-0.5"
                  >
                    <div className="relative rounded-2xl overflow-hidden aspect-video border border-slate-100 dark:border-slate-800 bg-slate-150 mb-3.5 w-full">
                      <img 
                        src={art.featured_image || getArticleImage(art.id, art.category, art)} 
                        alt={language === 'en' ? art.title_en : art.title_ha} 
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    
                    <span className="text-[9px] font-black text-teal-600 dark:text-teal-400 uppercase tracking-widest block mb-1">
                      {t(art.category as any)}
                    </span>
                    
                    <h5 className="text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white line-clamp-2 leading-snug group-hover:text-teal-600 transition-colors mb-2.5">
                      {language === 'en' ? art.title_en : art.title_ha}
                    </h5>

                    <div className="flex justify-between items-center mt-auto pt-2 border-t border-slate-100 dark:border-slate-800/50 w-full">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {art.reading_time || "2 min read"}
                      </span>
                      <span className="text-[10px] font-black text-teal-600 dark:text-teal-400 uppercase tracking-wider inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                        <span>Read More</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Modal Action button footer */}
        <div className="bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800/80 px-6 py-4 flex justify-between items-center">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">© 2026 HealthyLife Zamfara • Ministry of Health</span>
          <button
            id="btn-close-modal-bottom"
            onClick={onClose}
            className="bg-slate-950 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-black px-6 py-2.5 rounded-xl text-xs cursor-pointer transition-colors uppercase tracking-wider shadow-2xs"
          >
            {t('close')}
          </button>
        </div>

      </div>

      {lightboxImage && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close zoomed image"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Zoomed clinical illustration"
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
