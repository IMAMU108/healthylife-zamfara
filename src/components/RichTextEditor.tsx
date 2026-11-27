import React, { useState, useEffect, useRef } from 'react';
import { 
  Heading1, Heading2, Heading3, Bold, Italic, Link2, 
  Image as ImageIcon, Film, FileText, Table, Quote, 
  HelpCircle, Sparkles, CheckSquare, List, ListOrdered, 
  ChevronDown, Save, FileEdit, Eye, Monitor, Tablet, 
  Smartphone, Plus, Trash2, ArrowUp, ArrowDown, Settings, 
  Globe, Clock, Key, AlertCircle, RefreshCw, Calendar, Tag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MediaLibrary } from './MediaLibrary';
import { Article } from '../lib/supabase';

// Helper function to calculate reading time
const calculateReadingTime = (text: string): string => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);
  return `${minutes} min read`;
};

// Types of content blocks
export interface EditorBlock {
  id: string;
  type: 'paragraph' | 'heading' | 'list' | 'checklist' | 'blockquote' | 'table' | 'image' | 'video' | 'pdf' | 'divider';
  headingLevel?: 1 | 2 | 3 | 4;
  text?: string;
  listItems?: string[];
  checklistItems?: { text: string; checked: boolean }[];
  imageUrl?: string;
  imageCaption?: string;
  imageAlignment?: 'left' | 'center' | 'right';
  videoUrl?: string; // YouTube or direct
  pdfUrl?: string;
  pdfName?: string;
  tableHeaders?: string[];
  tableRows?: string[][];
  align?: 'left' | 'center' | 'right' | 'justify';
}

interface RichTextEditorProps {
  initialArticle?: Partial<Article> | null;
  onSave: (articleData: Partial<Article>) => void;
  onCancel: () => void;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  initialArticle,
  onSave,
  onCancel
}) => {
  // Tabs: 'blocks' (Visual Builder), 'raw' (Markdown Code), 'preview' (Live View)
  const [activeTab, setActiveTab] = useState<'blocks' | 'raw' | 'preview'>('blocks');
  
  // Viewport previews
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Metadata states
  const [titleEn, setTitleEn] = useState(initialArticle?.title_en || '');
  const [titleHa, setTitleHa] = useState(initialArticle?.title_ha || '');
  const [category, setCategory] = useState<any>(initialArticle?.category || 'health_tips');
  const [author, setAuthor] = useState(initialArticle?.author || 'Zainab Muhammad');
  const [isFeatured, setIsFeatured] = useState(initialArticle?.is_featured || false);
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled' | 'archived'>(initialArticle?.status || 'draft');
  const [scheduledAt, setScheduledAt] = useState(initialArticle?.scheduled_at || '');
  
  // SEO Metadata
  const [seoTitle, setSeoTitle] = useState(initialArticle?.seo_title || '');
  const [seoDescription, setSeoDescription] = useState(initialArticle?.seo_description || '');
  const [seoKeywords, setSeoKeywords] = useState<string[]>(initialArticle?.seo_keywords || []);
  const [keywordInput, setKeywordInput] = useState('');
  const [urlSlug, setUrlSlug] = useState(initialArticle?.url_slug || '');

  // Tags
  const [tags, setTags] = useState<string[]>(initialArticle?.tags || []);
  const [tagInput, setTagInput] = useState('');

  // Primary Content in Markdown format (English)
  const [markdownContentEn, setMarkdownContentEn] = useState(initialArticle?.content_en || '');
  // Primary Content in Markdown format (Hausa)
  const [markdownContentHa, setMarkdownContentHa] = useState(initialArticle?.content_ha || '');

  // Visual Blocks (defaults if none are parsed)
  const [blocksEn, setBlocksEn] = useState<EditorBlock[]>([]);
  const [blocksHa, setBlocksHa] = useState<EditorBlock[]>([]);
  
  // Current active language for editor (English or Hausa tabs)
  const [editorLanguage, setEditorLanguage] = useState<'en' | 'ha'>('en');

  // Media Library Modal Controls
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaSelectTarget, setMediaSelectTarget] = useState<{ blockId: string; type: 'image' | 'video' | 'pdf' } | null>(null);

  // Auto-save feedback
  const [lastAutosaved, setLastAutosaved] = useState<string>('');
  const [showAutosavedAlert, setShowAutosavedAlert] = useState(false);

  // Initialize blocks from existing markdown or set defaults
  useEffect(() => {
    if (initialArticle) {
      if (initialArticle.content_en) {
        setBlocksEn(parseMarkdownToBlocks(initialArticle.content_en));
      } else {
        setBlocksEn([{ id: 'b1', type: 'paragraph', text: 'Start writing your English article here...' }]);
      }
      
      if (initialArticle.content_ha) {
        setBlocksHa(parseMarkdownToBlocks(initialArticle.content_ha));
      } else {
        setBlocksHa([{ id: 'h1', type: 'paragraph', text: 'Fara rubuta labarinka na Hausa anan...' }]);
      }
    } else {
      setBlocksEn([{ id: 'b1', type: 'paragraph', text: 'Start writing your English article here...' }]);
      setBlocksHa([{ id: 'h1', type: 'paragraph', text: 'Fara rubuta labarinka na Hausa anan...' }]);
    }
  }, [initialArticle]);

  // Sync Markdown states when blocks change
  useEffect(() => {
    if (activeTab === 'blocks') {
      setMarkdownContentEn(serializeBlocksToMarkdown(blocksEn));
      setMarkdownContentHa(serializeBlocksToMarkdown(blocksHa));
    }
  }, [blocksEn, blocksHa, activeTab]);

  // Sync Blocks state when Markdown changes
  const handleMarkdownChangeEn = (val: string) => {
    setMarkdownContentEn(val);
  };

  const handleMarkdownChangeHa = (val: string) => {
    setMarkdownContentHa(val);
  };

  const syncMarkdownToBlocks = () => {
    setBlocksEn(parseMarkdownToBlocks(markdownContentEn));
    setBlocksHa(parseMarkdownToBlocks(markdownContentHa));
  };

  // 30 Seconds Auto-saver
  useEffect(() => {
    const timer = setInterval(() => {
      // Save draft in localStorage
      const draftData = {
        titleEn,
        titleHa,
        category,
        author,
        isFeatured,
        status,
        scheduledAt,
        seoTitle,
        seoDescription,
        seoKeywords,
        urlSlug,
        tags,
        contentEn: markdownContentEn,
        contentHa: markdownContentHa,
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem('hlz_cms_autosave_draft', JSON.stringify(draftData));
      
      const now = new Date();
      setLastAutosaved(now.toLocaleTimeString());
      setShowAutosavedAlert(true);
      setTimeout(() => setShowAutosavedAlert(false), 2000);
    }, 30000);

    return () => clearInterval(timer);
  }, [
    titleEn, titleHa, category, author, isFeatured, status, 
    scheduledAt, seoTitle, seoDescription, seoKeywords, urlSlug, 
    tags, markdownContentEn, markdownContentHa
  ]);

  // Load auto-save on demand if it exists
  const checkAutoSaveDraft = () => {
    const raw = localStorage.getItem('hlz_cms_autosave_draft');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (confirm(`A draft auto-saved at ${new Date(parsed.timestamp).toLocaleTimeString()} was found. Would you like to restore it?`)) {
          setTitleEn(parsed.titleEn || '');
          setTitleHa(parsed.titleHa || '');
          setCategory(parsed.category || 'health_tips');
          setAuthor(parsed.author || 'Zainab Muhammad');
          setIsFeatured(parsed.isFeatured || false);
          setStatus(parsed.status || 'draft');
          setScheduledAt(parsed.scheduledAt || '');
          setSeoTitle(parsed.seoTitle || '');
          setSeoDescription(parsed.seoDescription || '');
          setSeoKeywords(parsed.seoKeywords || []);
          setUrlSlug(parsed.urlSlug || '');
          setTags(parsed.tags || []);
          setMarkdownContentEn(parsed.contentEn || '');
          setMarkdownContentHa(parsed.contentHa || '');
          setBlocksEn(parseMarkdownToBlocks(parsed.contentEn || ''));
          setBlocksHa(parseMarkdownToBlocks(parsed.contentHa || ''));
        }
      } catch (e) {
        // failed to load
      }
    }
  };

  useEffect(() => {
    // Check if auto-save draft exists on mount
    const raw = localStorage.getItem('hlz_cms_autosave_draft');
    if (raw) {
      setTimeout(() => checkAutoSaveDraft(), 1000);
    }
  }, []);

  // Generate URL slug from title
  const handleGenerateSlug = () => {
    if (titleEn.trim() !== '') {
      const slug = titleEn
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setUrlSlug(slug);
      if (!seoTitle) setSeoTitle(titleEn);
    }
  };

  // Tag inputs
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim() !== '') {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter(tag => tag !== t));
  };

  // Keyword SEO Inputs
  const handleAddKeyword = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && keywordInput.trim() !== '') {
      e.preventDefault();
      if (!seoKeywords.includes(keywordInput.trim())) {
        setSeoKeywords([...seoKeywords, keywordInput.trim()]);
      }
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (k: string) => {
    setSeoKeywords(seoKeywords.filter(key => key !== k));
  };

  // Visual Block Manipulation Operations
  const activeBlocks = editorLanguage === 'en' ? blocksEn : blocksHa;
  const setActiveBlocks = (newBlocks: EditorBlock[]) => {
    if (editorLanguage === 'en') {
      setBlocksEn(newBlocks);
    } else {
      setBlocksHa(newBlocks);
    }
  };

  const handleAddBlock = (type: EditorBlock['type'], data: Partial<EditorBlock> = {}) => {
    const newBlock: EditorBlock = {
      id: 'b-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type,
      text: '',
      ...data
    };
    
    if (type === 'list') {
      newBlock.listItems = [''];
    } else if (type === 'checklist') {
      newBlock.checklistItems = [{ text: '', checked: false }];
    } else if (type === 'table') {
      newBlock.tableHeaders = ['Header 1', 'Header 2'];
      newBlock.tableRows = [['Cell 1', 'Cell 2']];
    } else if (type === 'heading') {
      newBlock.headingLevel = 2;
    }

    setActiveBlocks([...activeBlocks, newBlock]);
  };

  const handleUpdateBlock = (blockId: string, updated: Partial<EditorBlock>) => {
    setActiveBlocks(activeBlocks.map(b => b.id === blockId ? { ...b, ...updated } : b));
  };

  const handleDeleteBlock = (blockId: string) => {
    if (activeBlocks.length <= 1) return; // keep at least one block
    setActiveBlocks(activeBlocks.filter(b => b.id !== blockId));
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === activeBlocks.length - 1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    const newBlocks = [...activeBlocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[swapIndex];
    newBlocks[swapIndex] = temp;
    setActiveBlocks(newBlocks);
  };

  // Open media selector modal
  const triggerMediaSelector = (blockId: string, type: 'image' | 'video' | 'pdf') => {
    setMediaSelectTarget({ blockId, type });
    setMediaModalOpen(true);
  };

  const handleMediaSelected = (url: string, name: string) => {
    if (mediaSelectTarget) {
      const { blockId, type } = mediaSelectTarget;
      if (type === 'image') {
        handleUpdateBlock(blockId, { imageUrl: url, imageCaption: name.replace(/\.[^/.]+$/, "") });
      } else if (type === 'video') {
        handleUpdateBlock(blockId, { videoUrl: url });
      } else if (type === 'pdf') {
        handleUpdateBlock(blockId, { pdfUrl: url, pdfName: name });
      }
    }
    setMediaModalOpen(false);
    setMediaSelectTarget(null);
  };

  // Final Action Triggers
  const handlePreSave = () => {
    // Generate slug if none exists
    let finalSlug = urlSlug;
    if (!finalSlug && titleEn) {
      finalSlug = titleEn
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
    }

    const calculatedTime = calculateReadingTime(markdownContentEn);

    onSave({
      title_en: titleEn,
      title_ha: titleHa,
      content_en: markdownContentEn,
      content_ha: markdownContentHa,
      category,
      author,
      is_featured: isFeatured,
      status,
      scheduled_at: status === 'scheduled' ? scheduledAt : undefined,
      seo_title: seoTitle || titleEn,
      seo_description: seoDescription || titleEn,
      seo_keywords: seoKeywords,
      url_slug: finalSlug,
      tags,
      reading_time: calculatedTime,
      last_updated: new Date().toISOString()
    });

    // Remove auto-save from storage
    localStorage.removeItem('hlz_cms_autosave_draft');
  };

  // Markdown parsing parser logic (Translating raw markdown string back into edit blocks)
  const parseMarkdownToBlocks = (markdown: string): EditorBlock[] => {
    if (!markdown) return [{ id: 'b1', type: 'paragraph', text: '' }];
    
    const lines = markdown.split('\n\n');
    const blocks: EditorBlock[] = [];
    
    lines.forEach((block, idx) => {
      const trimmed = block.trim();
      if (!trimmed) return;
      
      const id = 'b-' + idx + '-' + Math.floor(Math.random() * 1000);
      
      if (trimmed.startsWith('# ')) {
        blocks.push({ id, type: 'heading', headingLevel: 1, text: trimmed.substring(2) });
      } else if (trimmed.startsWith('## ')) {
        blocks.push({ id, type: 'heading', headingLevel: 2, text: trimmed.substring(3) });
      } else if (trimmed.startsWith('### ')) {
        blocks.push({ id, type: 'heading', headingLevel: 3, text: trimmed.substring(4) });
      } else if (trimmed.startsWith('#### ')) {
        blocks.push({ id, type: 'heading', headingLevel: 4, text: trimmed.substring(5) });
      } else if (trimmed.startsWith('> ')) {
        blocks.push({ id, type: 'blockquote', text: trimmed.substring(2) });
      } else if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const items = trimmed.split('\n').map(l => l.replace(/^[\s*-]+/, '').trim());
        blocks.push({ id, type: 'list', listItems: items });
      } else if (/^\d+\./.test(trimmed)) {
        const items = trimmed.split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim());
        blocks.push({ id, type: 'list', listItems: items });
      } else if (trimmed.startsWith('![') && trimmed.includes('](')) {
        const alt = trimmed.substring(2, trimmed.indexOf(']('));
        const url = trimmed.substring(trimmed.indexOf('](') + 2, trimmed.length - 1);
        blocks.push({ id, type: 'image', imageUrl: url, imageCaption: alt, imageAlignment: 'center' });
      } else if (trimmed.startsWith('[Download PDF](')) {
        const url = trimmed.substring(trimmed.indexOf('(') + 1, trimmed.length - 1);
        blocks.push({ id, type: 'pdf', pdfUrl: url, pdfName: 'PDF Document Attachment' });
      } else if (trimmed.includes('|') && trimmed.split('\n').length >= 2) {
        const rows = trimmed.split('\n').map(l => l.split('|').map(c => c.trim()).filter((_, i, arr) => i !== 0 && i !== arr.length - 1));
        const headers = rows[0];
        const cells = rows.slice(2); // skip alignment row
        blocks.push({ id, type: 'table', tableHeaders: headers, tableRows: cells });
      } else if (trimmed === '---') {
        blocks.push({ id, type: 'divider' });
      } else {
        blocks.push({ id, type: 'paragraph', text: trimmed });
      }
    });
    
    return blocks.length > 0 ? blocks : [{ id: 'b1', type: 'paragraph', text: '' }];
  };

  // Blocks serialization parser logic (Translating visual blocks into markdown string)
  const serializeBlocksToMarkdown = (blocks: EditorBlock[]): string => {
    return blocks.map(block => {
      switch (block.type) {
        case 'heading': {
          const hashes = '#'.repeat(block.headingLevel || 2);
          return `${hashes} ${block.text}`;
        }
        case 'blockquote':
          return `> ${block.text}`;
        case 'list':
          return block.listItems?.map(item => `* ${item}`).join('\n') || '';
        case 'checklist':
          return block.checklistItems?.map(item => `* [${item.checked ? 'x' : ' '}] ${item.text}`).join('\n') || '';
        case 'image':
          return `![${block.imageCaption || 'image'}](${block.imageUrl || ''})`;
        case 'video':
          return `\nVideo Asset URL: ${block.videoUrl || ''}\n`;
        case 'pdf':
          return `[Download PDF](${block.pdfUrl || ''})`;
        case 'table': {
          if (!block.tableHeaders || !block.tableRows) return '';
          const headerLine = `| ${block.tableHeaders.join(' | ')} |`;
          const sepLine = `| ${block.tableHeaders.map(() => '---').join(' | ')} |`;
          const rowLines = block.tableRows.map(row => `| ${row.join(' | ')} |`).join('\n');
          return `${headerLine}\n${sepLine}\n${rowLines}`;
        }
        case 'divider':
          return '---';
        case 'paragraph':
        default:
          return block.text || '';
      }
    }).join('\n\n');
  };

  return (
    <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col min-h-[600px] relative">
      
      {/* Save Draft Notification */}
      <AnimatePresence>
        {showAutosavedAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 right-4 z-40 bg-emerald-600 border border-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md"
          >
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Draft Saved locally ({lastAutosaved})</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor Main Header Bar */}
      <div className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {initialArticle ? 'CMS Editor Mode' : 'New Article Draft'}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              {titleEn || 'Untitled Document'}
            </span>
          </div>
        </div>

        {/* Save & Publish Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 cursor-pointer"
          >
            Exit Editor
          </button>
          
          <button
            onClick={handlePreSave}
            className="flex items-center gap-1.5 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save & Publish</span>
          </button>
        </div>
      </div>

      {/* Tab Selectors & Language Selectors */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col sm:flex-row justify-between px-6 py-1 gap-2">
        <div className="flex overflow-x-auto">
          <button
            onClick={() => {
              syncMarkdownToBlocks();
              setActiveTab('blocks');
            }}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-black uppercase tracking-wider cursor-pointer ${
              activeTab === 'blocks' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Visual Blocks</span>
          </button>

          <button
            onClick={() => {
              if (activeTab === 'blocks') {
                setMarkdownContentEn(serializeBlocksToMarkdown(blocksEn));
                setMarkdownContentHa(serializeBlocksToMarkdown(blocksHa));
              }
              setActiveTab('raw');
            }}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-black uppercase tracking-wider cursor-pointer ${
              activeTab === 'raw' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <FileEdit className="w-4 h-4" />
            <span>Markdown Source</span>
          </button>

          <button
            onClick={() => {
              if (activeTab === 'blocks') {
                setMarkdownContentEn(serializeBlocksToMarkdown(blocksEn));
                setMarkdownContentHa(serializeBlocksToMarkdown(blocksHa));
              }
              setActiveTab('preview');
            }}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-black uppercase tracking-wider cursor-pointer ${
              activeTab === 'preview' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>Live Device Preview</span>
          </button>
        </div>

        {/* Translation Language Switcher */}
        <div className="flex gap-1 items-center self-center py-2 sm:py-0">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mr-1">Translate Language:</span>
          <button
            onClick={() => setEditorLanguage('en')}
            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
              editorLanguage === 'en' ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setEditorLanguage('ha')}
            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
              editorLanguage === 'ha' ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800'
            }`}
          >
            Hausa (Fassara)
          </button>
        </div>
      </div>

      {/* Primary Layout Area */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden min-h-[500px]">
        {/* Left main pane (Editor, Blocks, or Preview) */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/10 min-h-[400px]">
          
          {/* Metadata Textfields in Editor view */}
          {activeTab !== 'preview' && (
            <div className="bg-white dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 mb-6 shadow-xs">
              <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Document Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Article Title (English)
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => {
                      setTitleEn(e.target.value);
                      if (!urlSlug) setUrlSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                    }}
                    placeholder="Enter English Title"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-950 dark:text-slate-50 dark:bg-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Article Title (Hausa - Fassara)
                  </label>
                  <input
                    type="text"
                    value={titleHa}
                    onChange={(e) => setTitleHa(e.target.value)}
                    placeholder="Suna da Hausa"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-950 dark:text-slate-50 dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: VISUAL BLOCKS BUILDER */}
          {activeTab === 'blocks' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-teal-50/40 border border-teal-100 dark:bg-teal-950/10 dark:border-teal-900/50 p-4 rounded-2xl">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-bold">
                    Editing <strong>{editorLanguage === 'en' ? 'English Content Blocks' : 'Bayanin Hausa Blocks'}</strong>. Move blocks up/down easily.
                  </p>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  <button
                    onClick={() => handleAddBlock('paragraph')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    + Paragraph
                  </button>
                  <button
                    onClick={() => handleAddBlock('heading')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    + Heading
                  </button>
                  <button
                    onClick={() => handleAddBlock('list')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    + List
                  </button>
                  <button
                    onClick={() => handleAddBlock('checklist')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    + Checklist
                  </button>
                  <button
                    onClick={() => handleAddBlock('image')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    + Image
                  </button>
                  <button
                    onClick={() => handleAddBlock('table')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    + Table
                  </button>
                </div>
              </div>

              {/* Staggered Visual Blocks Render */}
              <div className="space-y-4 pb-20">
                {activeBlocks.map((block, index) => (
                  <div
                    key={block.id}
                    className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 md:p-6 shadow-xs group/block relative hover:shadow-md transition-shadow"
                  >
                    {/* Block Action Header bar */}
                    <div className="absolute right-4 top-4 opacity-10 md:opacity-0 group-hover/block:opacity-100 flex gap-1 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-1 transition-all">
                      <button
                        onClick={() => handleMoveBlock(index, 'up')}
                        disabled={index === 0}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveBlock(index, 'down')}
                        disabled={index === activeBlocks.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBlock(block.id)}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Rendering inputs depending on Block Type */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-500 font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full">
                          Block {index + 1}: {block.type}
                        </span>
                      </div>

                      {/* Paragraph Type */}
                      {block.type === 'paragraph' && (
                        <textarea
                          value={block.text}
                          onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                          placeholder="Write clean paragraph content here..."
                          rows={3}
                          className="w-full text-sm md:text-base border-0 focus:ring-0 p-0 focus:outline-hidden text-slate-800 dark:text-slate-200 placeholder-slate-400 bg-transparent resize-y"
                        />
                      )}

                      {/* Heading Type */}
                      {block.type === 'heading' && (
                        <div className="flex gap-3 flex-wrap items-center">
                          <select
                            value={block.headingLevel || 2}
                            onChange={(e) => handleUpdateBlock(block.id, { headingLevel: Number(e.target.value) as any })}
                            className="bg-slate-100 dark:bg-slate-900 border-0 rounded-xl px-2.5 py-1 text-[10px] font-black uppercase text-slate-600 dark:text-slate-300 focus:ring-0 cursor-pointer"
                          >
                            <option value={1}>Heading 1</option>
                            <option value={2}>Heading 2</option>
                            <option value={3}>Heading 3</option>
                            <option value={4}>Heading 4</option>
                          </select>
                          <input
                            type="text"
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            placeholder="Type Heading text..."
                            className="flex-1 bg-transparent border-b border-slate-200 dark:border-slate-800 py-1 font-bold text-slate-900 dark:text-slate-100 focus:outline-hidden text-sm md:text-base"
                          />
                        </div>
                      )}

                      {/* Blockquote Type */}
                      {block.type === 'blockquote' && (
                        <div className="border-l-4 border-teal-500 pl-4 py-1 italic bg-teal-50/10 rounded-r-xl">
                          <textarea
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            placeholder="Type inspirational blockquote content..."
                            rows={2}
                            className="w-full text-xs md:text-sm border-0 focus:ring-0 p-0 focus:outline-hidden text-slate-800 dark:text-slate-300 bg-transparent resize-none font-medium"
                          />
                        </div>
                      )}

                      {/* List Type */}
                      {block.type === 'list' && (
                        <div className="space-y-1.5 pl-4">
                          {block.listItems?.map((li, liIdx) => (
                            <div key={liIdx} className="flex gap-2 items-center">
                              <span className="text-slate-400 select-none font-bold">&bull;</span>
                              <input
                                type="text"
                                value={li}
                                onChange={(e) => {
                                  const updated = [...(block.listItems || [])];
                                  updated[liIdx] = e.target.value;
                                  handleUpdateBlock(block.id, { listItems: updated });
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const updated = [...(block.listItems || [])];
                                    updated.splice(liIdx + 1, 0, '');
                                    handleUpdateBlock(block.id, { listItems: updated });
                                  } else if (e.key === 'Backspace' && li === '' && (block.listItems || []).length > 1) {
                                    e.preventDefault();
                                    const updated = (block.listItems || []).filter((_, i) => i !== liIdx);
                                    handleUpdateBlock(block.id, { listItems: updated });
                                  }
                                }}
                                placeholder="List item (press Enter for next)"
                                className="flex-1 bg-transparent border-0 border-b border-dashed border-slate-100 dark:border-slate-800 p-0 text-xs md:text-sm focus:outline-hidden text-slate-800 dark:text-slate-200"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Checklist Type */}
                      {block.type === 'checklist' && (
                        <div className="space-y-1.5 pl-4">
                          {block.checklistItems?.map((cli, cliIdx) => (
                            <div key={cliIdx} className="flex gap-2 items-center">
                              <input
                                type="checkbox"
                                checked={cli.checked}
                                onChange={(e) => {
                                  const updated = [...(block.checklistItems || [])];
                                  updated[cliIdx] = { ...updated[cliIdx], checked: e.target.checked };
                                  handleUpdateBlock(block.id, { checklistItems: updated });
                                }}
                                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                              />
                              <input
                                type="text"
                                value={cli.text}
                                onChange={(e) => {
                                  const updated = [...(block.checklistItems || [])];
                                  updated[cliIdx] = { ...updated[cliIdx], text: e.target.value };
                                  handleUpdateBlock(block.id, { checklistItems: updated });
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const updated = [...(block.checklistItems || [])];
                                    updated.splice(cliIdx + 1, 0, { text: '', checked: false });
                                    handleUpdateBlock(block.id, { checklistItems: updated });
                                  } else if (e.key === 'Backspace' && cli.text === '' && (block.checklistItems || []).length > 1) {
                                    e.preventDefault();
                                    const updated = (block.checklistItems || []).filter((_, i) => i !== cliIdx);
                                    handleUpdateBlock(block.id, { checklistItems: updated });
                                  }
                                }}
                                placeholder="Checklist item (press Enter for next)"
                                className="flex-1 bg-transparent border-0 border-b border-dashed border-slate-100 dark:border-slate-800 p-0 text-xs md:text-sm focus:outline-hidden text-slate-800 dark:text-slate-200"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Image Type */}
                      {block.type === 'image' && (
                        <div className="space-y-3">
                          {block.imageUrl ? (
                            <div className="relative aspect-video max-h-60 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-100 inline-block max-w-sm">
                              <img src={block.imageUrl} alt={block.imageCaption} className="w-full h-full object-cover" />
                              <button
                                onClick={() => handleUpdateBlock(block.id, { imageUrl: '' })}
                                className="absolute top-2 right-2 p-1.5 bg-black/70 hover:bg-black/90 text-white rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => triggerMediaSelector(block.id, 'image')}
                              className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100/50 cursor-pointer transition-colors max-w-sm flex flex-col items-center justify-center space-y-2"
                            >
                              <ImageIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Select Image from Media Library
                              </p>
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-xl">
                            <input
                              type="text"
                              value={block.imageCaption || ''}
                              onChange={(e) => handleUpdateBlock(block.id, { imageCaption: e.target.value })}
                              placeholder="Image Caption / Alt tag..."
                              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-transparent rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
                            />
                            <div className="flex gap-1.5 items-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Align:</span>
                              {['left', 'center', 'right'].map(al => (
                                <button
                                  key={al}
                                  onClick={() => handleUpdateBlock(block.id, { imageAlignment: al as any })}
                                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-md tracking-wider cursor-pointer ${
                                    block.imageAlignment === al ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                                  }`}
                                >
                                  {al}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* PDF Attachment Type */}
                      {block.type === 'pdf' && (
                        <div className="space-y-3">
                          {block.pdfUrl ? (
                            <div className="flex items-center justify-between border border-slate-200 dark:border-slate-800 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 max-w-md">
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText className="w-5 h-5 text-red-500 shrink-0" />
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{block.pdfName || 'Document'}</span>
                              </div>
                              <button
                                onClick={() => handleUpdateBlock(block.id, { pdfUrl: '', pdfName: '' })}
                                className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => triggerMediaSelector(block.id, 'pdf')}
                              className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100/50 cursor-pointer transition-colors max-w-sm flex flex-col items-center justify-center space-y-2"
                            >
                              <FileText className="w-6 h-6 text-red-500" />
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Select PDF from Media Library
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Table Block Type */}
                      {block.type === 'table' && block.tableHeaders && block.tableRows && (
                        <div className="space-y-3 overflow-x-auto">
                          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-900">
                              <tr>
                                {block.tableHeaders.map((head, hIdx) => (
                                  <th key={hIdx} className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-left">
                                    <input
                                      type="text"
                                      value={head}
                                      onChange={(e) => {
                                        const updatedHeaders = [...(block.tableHeaders || [])];
                                        updatedHeaders[hIdx] = e.target.value;
                                        handleUpdateBlock(block.id, { tableHeaders: updatedHeaders });
                                      }}
                                      className="bg-transparent border-0 p-0 text-xs font-bold text-slate-700 dark:text-slate-300 focus:ring-0 focus:outline-hidden"
                                    />
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {block.tableRows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-3 py-2 border border-slate-200 dark:border-slate-800">
                                      <input
                                        type="text"
                                        value={cell}
                                        onChange={(e) => {
                                          const updatedRows = [...(block.tableRows || [])];
                                          updatedRows[rIdx][cIdx] = e.target.value;
                                          handleUpdateBlock(block.id, { tableRows: updatedRows });
                                        }}
                                        className="bg-transparent border-0 p-0 text-xs text-slate-600 dark:text-slate-400 focus:ring-0 focus:outline-hidden"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>

                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const newRow = Array((block.tableHeaders || []).length).fill('New Cell');
                                handleUpdateBlock(block.id, { tableRows: [...(block.tableRows || []), newRow] });
                              }}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-600 transition-colors cursor-pointer"
                            >
                              + Add Row
                            </button>
                            <button
                              onClick={() => {
                                const updatedHeaders = [...(block.tableHeaders || []), `Header ${block.tableHeaders!.length + 1}`];
                                const updatedRows = (block.tableRows || []).map(row => [...row, 'Cell']);
                                handleUpdateBlock(block.id, { tableHeaders: updatedHeaders, tableRows: updatedRows });
                              }}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-600 transition-colors cursor-pointer"
                            >
                              + Add Column
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Divider Type */}
                      {block.type === 'divider' && (
                        <div className="h-0.5 w-full bg-slate-200 dark:bg-slate-800 my-4" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* End of Blocks Button Panel */}
              <div className="flex justify-center py-6 border-t border-slate-200 dark:border-slate-800">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddBlock('paragraph')}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Block</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RAW MARKDOWN CODE EDITOR WITH TOOLBAR */}
          {activeTab === 'raw' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                {[
                  { icon: Bold, syntax: '**', label: 'Bold', placeholder: 'Strong Text' },
                  { icon: Italic, syntax: '*', label: 'Italic', placeholder: 'Emphasized Text' },
                  { icon: Quote, syntax: '\n> ', label: 'Blockquote', placeholder: 'Quote text here' },
                  { icon: List, syntax: '\n* ', label: 'Bullet List', placeholder: 'List Item' },
                  { icon: ListOrdered, syntax: '\n1. ', label: 'Ordered List', placeholder: 'Ordered Item' },
                  { icon: Heading1, syntax: '\n# ', label: 'Heading 1', placeholder: 'Main Heading' },
                  { icon: Heading2, syntax: '\n## ', label: 'Heading 2', placeholder: 'Section Heading' },
                  { icon: Heading3, syntax: '\n### ', label: 'Heading 3', placeholder: 'Subheading' },
                  { icon: Link2, syntax: '[Anchor Text](https://example.com)', label: 'Hyperlink', placeholder: '' },
                ].map((btn, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const txtarea = document.getElementById(`markdown-raw-area-${editorLanguage}`) as HTMLTextAreaElement;
                      if (!txtarea) return;
                      const start = txtarea.selectionStart;
                      const end = txtarea.selectionEnd;
                      const text = txtarea.value;
                      const selected = text.substring(start, end) || btn.placeholder;
                      const replaced = text.substring(0, start) + btn.syntax + selected + (btn.syntax.trim() === '>' || btn.syntax.startsWith('\n') ? '' : btn.syntax) + text.substring(end);
                      
                      if (editorLanguage === 'en') {
                        setMarkdownContentEn(replaced);
                      } else {
                        setMarkdownContentHa(replaced);
                      }
                      setTimeout(() => {
                        txtarea.focus();
                        txtarea.setSelectionRange(start + btn.syntax.length, start + btn.syntax.length + selected.length);
                      }, 100);
                    }}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    title={btn.label}
                  >
                    <btn.icon className="w-4 h-4" />
                  </button>
                ))}

                {/* Media Library insert helper inside Raw markdown */}
                <button
                  onClick={() => {
                    const id = 'raw-' + Date.now();
                    triggerMediaSelector(id, 'image');
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Insert Media Asset</span>
                </button>
              </div>

              <textarea
                id={`markdown-raw-area-${editorLanguage}`}
                value={editorLanguage === 'en' ? markdownContentEn : markdownContentHa}
                onChange={(e) => {
                  if (editorLanguage === 'en') {
                    handleMarkdownChangeEn(e.target.value);
                  } else {
                    handleMarkdownChangeHa(e.target.value);
                  }
                }}
                placeholder={editorLanguage === 'en' ? 'Write the English article in beautiful Markdown. You can use the toolbar helper buttons above.' : 'Rubuta labarin fassara da Hausa a nan...'}
                className="w-full h-96 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs md:text-sm font-mono focus:outline-hidden dark:bg-slate-950 text-slate-900 dark:text-slate-50"
              />
            </div>
          )}

          {/* TAB 3: LIVE PREVIEW WITH DEVICE LAYOUT CHANGER */}
          {activeTab === 'preview' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-2xl shadow-xs">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Viewport Screen Simulation
                </span>
                <div className="flex border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900">
                  {[
                    { id: 'desktop', icon: Monitor, label: 'Desktop' },
                    { id: 'tablet', icon: Tablet, label: 'Tablet' },
                    { id: 'mobile', icon: Smartphone, label: 'Mobile' }
                  ].map(dev => (
                    <button
                      key={dev.id}
                      onClick={() => setPreviewDevice(dev.id as any)}
                      className={`p-2 transition-colors flex items-center gap-1 cursor-pointer ${
                        previewDevice === dev.id ? 'bg-teal-600 text-white font-bold' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <dev.icon className="w-4 h-4" />
                      <span className="text-[10px] uppercase font-black tracking-wider px-1 hidden md:inline">{dev.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic device iframe simulator */}
              <div className="flex justify-center bg-slate-200 dark:bg-slate-950/40 p-4 rounded-3xl overflow-hidden min-h-[450px]">
                <div
                  className={`bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-2xl shadow-xl p-6 transition-all duration-300 overflow-y-auto ${
                    previewDevice === 'desktop' ? 'w-full max-w-4xl' : previewDevice === 'tablet' ? 'w-[640px]' : 'w-[360px]'
                  }`}
                >
                  {/* Article Rendering */}
                  <div className="space-y-4">
                    <span className="text-[9px] bg-teal-500/15 text-teal-600 dark:text-teal-400 font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full">
                      {category.toUpperCase().replace('_', ' ')}
                    </span>
                    <h1 className="text-xl md:text-2xl font-black text-slate-950 dark:text-slate-50 leading-tight">
                      {editorLanguage === 'en' ? titleEn || 'Article Title Placeholder' : titleHa || 'Sunan Labari'}
                    </h1>
                    <div className="flex gap-2 items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <span>By {author}</span>
                      <span>&bull;</span>
                      <span>{calculateReadingTime(editorLanguage === 'en' ? markdownContentEn : markdownContentHa)}</span>
                    </div>

                    <div className="h-0.5 bg-slate-100 dark:bg-slate-800 my-4" />

                    {/* Pre-render static content based on Markdown */}
                    <div className="text-sm text-slate-700 dark:text-slate-300 space-y-4 leading-relaxed whitespace-pre-wrap">
                      {(editorLanguage === 'en' ? markdownContentEn : markdownContentHa) || 'No content written yet. Start typing to see results live!'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right side pane (SEO Form, Scheduled publish, Tags) */}
        <div className="w-full lg:w-80 bg-white dark:bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shrink-0 space-y-6">
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-slate-500" />
              <span>CMS Controls & SEO</span>
            </h4>

            {/* Category and Author select fields */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
                >
                  <option value="health_tips">Daily Health Tips</option>
                  <option value="disease_prevention">Disease Prevention</option>
                  <option value="nutrition">Local Nutrition</option>
                  <option value="exercise">Exercise & Fitness</option>
                  <option value="medicine">Medicine Information</option>
                  <option value="first_aid">First Aid Guide</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  Author Name
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Zainab Muhammad"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden"
                />
              </div>

              {/* URL Slug Auto-Generator */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                    URL Slug
                  </label>
                  <button
                    onClick={handleGenerateSlug}
                    className="text-[8px] font-black text-teal-600 dark:text-teal-400 uppercase hover:underline cursor-pointer"
                  >
                    Auto-Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={urlSlug}
                  onChange={(e) => setUrlSlug(e.target.value)}
                  placeholder="url-slug-text-here"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden font-mono"
                />
              </div>

              {/* Status and Schedule Controls */}
              <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  Publishing Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
                >
                  <option value="draft">Draft (Private)</option>
                  <option value="published">Published (Live)</option>
                  <option value="scheduled">Scheduled Publish</option>
                  <option value="archived">Archived (Unpublished)</option>
                </select>

                {status === 'scheduled' && (
                  <div className="space-y-1 mt-2 p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-teal-500" />
                      <span>Set Date & Time</span>
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300"
                    />
                  </div>
                )}
              </div>

              {/* Tags Section */}
              <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  <span>Interactive Tags</span>
                </label>
                <div className="flex flex-wrap gap-1.5 mb-1.5 max-h-24 overflow-y-auto">
                  {tags.map(t => (
                    <span key={t} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 border border-teal-100 dark:border-teal-900/40 text-[9px] font-black uppercase">
                      <span>{t}</span>
                      <button onClick={() => handleRemoveTag(t)} className="text-teal-900 hover:text-red-600 font-extrabold cursor-pointer">x</button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Type tag & press Enter"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden"
                />
              </div>

              {/* Featured article checkbox */}
              <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                <input
                  id="checkbox-featured-article"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 cursor-pointer"
                />
                <label htmlFor="checkbox-featured-article" className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider cursor-pointer">
                  Feature this Article on Homepage
                </label>
              </div>

              {/* SEO Title & Description Panel */}
              <div className="space-y-3 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  <span>Google SEO Metadata</span>
                </h5>
                
                <div className="space-y-1">
                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider">SEO Meta Title</label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="E.g., Treating Malaria in Zamfara Communities"
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider">SEO Meta Description</label>
                  <textarea
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Enter short meta description..."
                    rows={2}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider">SEO Keywords</label>
                  <div className="flex flex-wrap gap-1 mb-1 max-h-16 overflow-y-auto">
                    {seoKeywords.map(k => (
                      <span key={k} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[8px] font-bold text-slate-600 dark:text-slate-400">
                        <span>{k}</span>
                        <button onClick={() => handleRemoveKeyword(k)} className="text-slate-400 hover:text-red-600 font-extrabold cursor-pointer">x</button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleAddKeyword}
                    placeholder="Type keyword & press Enter"
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Core dynamic stats footer bar */}
          <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 text-[10px] text-slate-400 font-black uppercase tracking-wider space-y-1 pl-1">
            <div className="flex justify-between">
              <span>Word Count:</span>
              <span className="text-slate-700 dark:text-slate-300 font-bold">{markdownContentEn.trim().split(/\s+/).filter(Boolean).length} words</span>
            </div>
            <div className="flex justify-between">
              <span>Reading Time:</span>
              <span className="text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1">
                <Clock className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                <span>{calculateReadingTime(markdownContentEn)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Media Library picker modal overlay */}
      <AnimatePresence>
        {mediaModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-5xl h-[85vh] flex flex-col rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <MediaLibrary
                mode="modal"
                onSelect={handleMediaSelected}
                selectedUrl={
                  mediaSelectTarget
                    ? mediaSelectTarget.type === 'image'
                      ? activeBlocks.find(b => b.id === mediaSelectTarget.blockId)?.imageUrl
                      : mediaSelectTarget.type === 'video'
                      ? activeBlocks.find(b => b.id === mediaSelectTarget.blockId)?.videoUrl
                      : activeBlocks.find(b => b.id === mediaSelectTarget.blockId)?.pdfUrl
                    : undefined
                }
                onClose={() => setMediaModalOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
