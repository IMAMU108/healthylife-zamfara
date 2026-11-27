import React, { useState, useEffect } from 'react';
import { 
  Folder, File, Image, Film, FileText, Upload, Trash2, 
  Copy, Check, Edit2, RefreshCw, Download, Maximize2, 
  X, Grid, List, Search, Eye, AlertCircle, ChevronLeft, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { localDB, MediaItem } from '../lib/supabase';

interface MediaLibraryProps {
  mode?: 'inline' | 'modal';
  onSelect?: (url: string, name: string) => void;
  selectedUrl?: string;
  onClose?: () => void;
}

const FOLDERS = [
  'Article Images',
  'Exercise Videos',
  'Hospital Images',
  'Campaign Banners',
  'First Aid Resources',
  'Medicine Resources',
  'Documents',
  'Other Files'
];

export const MediaLibrary: React.FC<MediaLibraryProps> = ({
  mode = 'inline',
  onSelect,
  selectedUrl,
  onClose
}) => {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [activeFolder, setActiveFolder] = useState<string | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState<'all' | 'image' | 'video' | 'pdf' | 'other'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc' | 'size_asc' | 'size_desc'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Selection states
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  
  // Upload and Action states
  const [uploadProgresses, setUploadProgresses] = useState<{ [key: string]: number }>({});
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  // Edit & View States
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renamingName, setRenamingName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeLightbox, setActiveLightbox] = useState<MediaItem | null>(null);

  // Load and refresh media list
  const loadMedia = () => {
    setMedia(localDB.getMedia());
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleCopyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (item: MediaItem) => {
    const link = document.createElement('a');
    link.href = item.url;
    link.download = item.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this file permanently?')) {
      localDB.deleteMedia(id);
      loadMedia();
      setSelectedItems(prev => prev.filter(item => item !== id));
    }
  };

  const handleRename = (id: string) => {
    if (renamingName.trim() === '') return;
    localDB.renameMedia(id, renamingName);
    setRenamingId(null);
    loadMedia();
  };

  const handleReplace = (id: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string || '';
      localDB.replaceMedia(id, dataUrl, file.size, file.type);
      loadMedia();
    };
    reader.readAsDataURL(file);
  };

  const handleUploadFiles = (files: FileList) => {
    const fileArray = Array.from(files);
    
    fileArray.forEach((file) => {
      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        setUploadErrors(prev => [...prev, `${file.name} exceeds the 50MB limit.`]);
        return;
      }

      const tempId = 'up-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
      setUploadProgresses(prev => ({ ...prev, [tempId]: 10 }));

      // Simulate step-by-step progress
      const interval = setInterval(() => {
        setUploadProgresses(prev => {
          const current = prev[tempId];
          if (current === undefined) return prev;
          if (current >= 90) {
            clearInterval(interval);
            return { ...prev, [tempId]: 90 };
          }
          return { ...prev, [tempId]: current + 15 };
        });
      }, 150);

      const reader = new FileReader();
      reader.onload = (e) => {
        setTimeout(() => {
          clearInterval(interval);
          setUploadProgresses(prev => {
            const copy = { ...prev };
            delete copy[tempId];
            return copy;
          });

          const fileDataUrl = e.target?.result as string || '';
          
          // Determine best target folder based on file type
          let targetFolder = 'Other Files';
          if (activeFolder !== 'all') {
            targetFolder = activeFolder;
          } else {
            if (file.type.startsWith('image/')) {
              targetFolder = 'Article Images';
            } else if (file.type.startsWith('video/')) {
              targetFolder = 'Exercise Videos';
            } else if (file.type === 'application/pdf') {
              targetFolder = 'Documents';
            }
          }

          localDB.addMedia({
            id: 'med-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            name: file.name,
            size: file.size,
            type: file.type || 'application/octet-stream',
            url: fileDataUrl,
            folder: targetFolder,
            uploaded_by: 'Zainab Muhammad'
          });

          loadMedia();
        }, 500);
      };
      
      reader.onerror = () => {
        clearInterval(interval);
        setUploadProgresses(prev => {
          const copy = { ...prev };
          delete copy[tempId];
          return copy;
        });
        setUploadErrors(prev => [...prev, `Failed to upload ${file.name}`]);
      };

      reader.readAsDataURL(file);
    });
  };

  // Filter & Sort
  const filteredMedia = media.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFolder = true;
    if (activeFolder !== 'all') {
      matchesFolder = item.folder === activeFolder;
    }

    let matchesType = true;
    if (fileTypeFilter === 'image') {
      matchesType = item.type.startsWith('image/');
    } else if (fileTypeFilter === 'video') {
      matchesType = item.type.startsWith('video/');
    } else if (fileTypeFilter === 'pdf') {
      matchesType = item.type === 'application/pdf';
    } else if (fileTypeFilter === 'other') {
      matchesType = !item.type.startsWith('image/') && !item.type.startsWith('video/') && item.type !== 'application/pdf';
    }

    return matchesSearch && matchesFolder && matchesType;
  });

  const sortedMedia = [...filteredMedia].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else if (sortBy === 'oldest') {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    } else if (sortBy === 'name_asc') {
      return a.name.localeCompare(b.name);
    } else if (sortBy === 'name_desc') {
      return b.name.localeCompare(a.name);
    } else if (sortBy === 'size_asc') {
      return a.size - b.size;
    } else {
      return b.size - a.size;
    }
  });

  const handleSelectItem = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedItems.length} selected files permanently?`)) {
      selectedItems.forEach(id => localDB.deleteMedia(id));
      setSelectedItems([]);
      loadMedia();
    }
  };

  return (
    <div className={`flex flex-col bg-slate-50 dark:bg-slate-900/40 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-colors ${
      mode === 'modal' ? 'fixed inset-4 md:inset-10 z-50 shadow-2xl bg-white' : 'w-full'
    }`}>
      {/* Modal Header */}
      {mode === 'modal' && (
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Select Media Asset
            </h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Choose an existing asset or upload a new one
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-colors text-slate-500 hover:text-slate-950 dark:hover:text-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Main Layout Area */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-[450px]">
        {/* Sidebar: Folder Navigation */}
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/20 p-4 shrink-0 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-2">
              Folders
            </h4>
            <div className="space-y-1">
              <button
                onClick={() => setActiveFolder('all')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeFolder === 'all'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  <span>All Assets</span>
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold ${activeFolder === 'all' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                  {media.length}
                </span>
              </button>

              {FOLDERS.map((folder) => {
                const count = media.filter(m => m.folder === folder).length;
                return (
                  <button
                    key={folder}
                    onClick={() => setActiveFolder(folder)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeFolder === folder
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Folder className="w-4 h-4" />
                      <span className="truncate max-w-[130px]">{folder}</span>
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold ${activeFolder === folder ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* User info info */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 hidden md:block">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2 mb-2">
              Media Account
            </p>
            <div className="bg-slate-100/55 dark:bg-slate-900/60 rounded-xl p-3 border border-slate-200/50 dark:border-slate-800/40">
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                Zainab Muhammad
              </p>
              <p className="text-[9px] text-teal-600 dark:text-teal-400 font-bold uppercase tracking-wider">
                Authorized Editor
              </p>
            </div>
          </div>
        </div>

        {/* Media List / Grid Section */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-slate-950">
          {/* Top Control Bar */}
          <div className="border-b border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search file names..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950"
                />
              </div>

              {/* Filtering / Sorting Controls */}
              <div className="flex flex-wrap gap-2 items-center">
                <select
                  value={fileTypeFilter}
                  onChange={(e: any) => setFileTypeFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden"
                >
                  <option value="all">All File Types</option>
                  <option value="image">Images</option>
                  <option value="video">Videos</option>
                  <option value="pdf">PDFs</option>
                  <option value="other">Other Docs</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden"
                >
                  <option value="newest">Newest Upload</option>
                  <option value="oldest">Oldest Upload</option>
                  <option value="name_asc">Name (A-Z)</option>
                  <option value="name_desc">Name (Z-A)</option>
                  <option value="size_asc">Size (Smallest)</option>
                  <option value="size_desc">Size (Largest)</option>
                </select>

                <div className="flex border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-teal-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bulk Action Panel */}
            {selectedItems.length > 0 && (
              <div className="bg-teal-50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/50 px-4 py-2.5 rounded-xl flex justify-between items-center animate-in fade-in duration-200">
                <span className="text-[11px] font-bold text-teal-800 dark:text-teal-300">
                  {selectedItems.length} item{selectedItems.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Selected</span>
                  </button>
                  <button
                    onClick={() => setSelectedItems([])}
                    className="px-3 py-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Upload / Drop Area */}
          <div className="p-4 shrink-0">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files) handleUploadFiles(e.dataTransfer.files);
              }}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-300 relative overflow-hidden flex flex-col items-center justify-center cursor-pointer ${
                isDragging
                  ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/20 scale-[0.99]'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30 hover:bg-slate-50 dark:hover:bg-slate-900/60'
              }`}
            >
              <input
                id="media-uploader-input"
                type="file"
                multiple
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                onChange={(e) => {
                  if (e.target.files) handleUploadFiles(e.target.files);
                }}
              />
              <Upload className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2 animate-bounce" />
              <p className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                Drag & Drop or Click to Upload Multiple Files
              </p>
              <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-wider">
                JPG, PNG, WEBP, MP4, PDF, DOCX, XLSX, PPTX (Up to 50MB)
              </p>
            </div>

            {/* Error notifications */}
            {uploadErrors.length > 0 && (
              <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl space-y-1">
                {uploadErrors.map((err, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-bold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{err}</span>
                  </div>
                ))}
                <button 
                  onClick={() => setUploadErrors([])} 
                  className="text-[9px] font-black uppercase text-red-700 dark:text-red-400 hover:underline pt-1"
                >
                  Clear Errors
                </button>
              </div>
            )}

            {/* Simulated Multi-upload progress bars */}
            {Object.keys(uploadProgresses).length > 0 && (
              <div className="mt-3 space-y-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-xl">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Uploading Assets...
                </p>
                {Object.entries(uploadProgresses).map(([id, prog]) => (
                  <div key={id} className="space-y-1">
                    <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-wider">
                      <span>File Asset</span>
                      <span>{prog}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-500 transition-all duration-200" style={{ width: `${prog}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Files Grid/List Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {sortedMedia.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <File className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  No assets found
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  Try clearing your filters, searching for something else, or uploading new files above.
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-12">
                {sortedMedia.map((item) => {
                  const isImage = item.type.startsWith('image/');
                  const isVideo = item.type.startsWith('video/');
                  const isPdf = item.type === 'application/pdf';
                  const isWord = item.type.includes('word') || item.name.endsWith('.docx') || item.name.endsWith('.doc');
                  const isExcel = item.type.includes('excel') || item.type.includes('sheet') || item.name.endsWith('.xlsx') || item.name.endsWith('.xls');
                  const isPpt = item.type.includes('presentation') || item.name.endsWith('.pptx') || item.name.endsWith('.ppt');

                  const isSelected = selectedItems.includes(item.id);
                  const isActiveSelect = selectedUrl === item.url;

                  return (
                    <div
                      key={item.id}
                      className={`relative group bg-white dark:bg-slate-900 border rounded-2xl p-3 flex flex-col justify-between hover:shadow-lg transition-all duration-300 cursor-pointer ${
                        isSelected 
                          ? 'border-teal-500 bg-teal-50/10 dark:bg-teal-950/5 ring-1 ring-teal-500' 
                          : isActiveSelect 
                          ? 'border-emerald-500 ring-1 ring-emerald-500 bg-emerald-50/10'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {/* Checkbox for Bulk Actions */}
                      <div className="absolute top-2 left-2 z-10">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectItem(item.id)}
                          className="w-4 h-4 rounded-sm text-teal-600 focus:ring-teal-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-2" onClick={() => {
                        if (mode === 'modal' && onSelect) {
                          onSelect(item.url, item.name);
                        } else {
                          setActiveLightbox(item);
                        }
                      }}>
                        {/* Thumbnail */}
                        <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 relative flex items-center justify-center">
                          {isImage ? (
                            <img
                              src={item.url}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              referrerPolicy="no-referrer"
                            />
                          ) : isVideo ? (
                            <div className="absolute inset-0 bg-slate-950 flex items-center justify-center text-white">
                              <Film className="w-7 h-7 text-teal-400 opacity-90" />
                              <span className="absolute bottom-1.5 right-1.5 text-[8px] bg-black/60 px-1 py-0.5 rounded text-white font-mono uppercase tracking-widest font-bold">Video</span>
                            </div>
                          ) : (
                            <div className="p-4">
                              {isPdf && <FileText className="w-8 h-8 text-red-500" />}
                              {isWord && <FileText className="w-8 h-8 text-blue-500" />}
                              {isExcel && <FileText className="w-8 h-8 text-emerald-500" />}
                              {isPpt && <FileText className="w-8 h-8 text-orange-500" />}
                              {!isPdf && !isWord && !isExcel && !isPpt && <File className="w-8 h-8 text-slate-400" />}
                            </div>
                          )}
                        </div>

                        {/* File Details */}
                        <div className="space-y-0.5">
                          {renamingId === item.id ? (
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="text"
                                value={renamingName}
                                onChange={(e) => setRenamingName(e.target.value)}
                                className="w-full text-xs font-semibold px-2 py-1 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-950 dark:text-slate-50"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleRename(item.id);
                                  if (e.key === 'Escape') setRenamingId(null);
                                }}
                                autoFocus
                              />
                            </div>
                          ) : (
                            <p className="text-[10px] font-black text-slate-800 dark:text-slate-200 truncate pr-4" title={item.name}>
                              {item.name}
                            </p>
                          )}
                          <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                            <span>{(item.size / 1024 / 1024).toFixed(2)} MB</span>
                            <span>{new Date(item.created_at).toLocaleDateString()}</span>
                          </div>
                          {item.uploaded_by && (
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                              by {item.uploaded_by}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Bottom action row */}
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2 mt-2 gap-1" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleCopyUrl(item.id, item.url)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title="Copy file URL"
                          >
                            {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          
                          <button
                            onClick={() => handleDownload(item)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title="Download file"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              setRenamingId(item.id);
                              setRenamingName(item.name);
                            }}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title="Rename"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Replace File Button */}
                          <div className="relative group/rep inline-block">
                            <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer" title="Replace file">
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="file"
                              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleReplace(item.id, file);
                              }}
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Delete File"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* List View Mode */
              <div className="space-y-2 pb-12">
                {sortedMedia.map((item) => {
                  const isImage = item.type.startsWith('image/');
                  const isVideo = item.type.startsWith('video/');
                  const isPdf = item.type === 'application/pdf';
                  const isSelected = selectedItems.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between border rounded-xl p-3 bg-white dark:bg-slate-900 transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-teal-500 bg-teal-50/10' 
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                      onClick={() => {
                        if (mode === 'modal' && onSelect) {
                          onSelect(item.url, item.name);
                        } else {
                          setActiveLightbox(item);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectItem(item.id)}
                          className="w-4 h-4 text-teal-600 rounded-sm focus:ring-teal-500 cursor-pointer"
                        />
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 flex items-center justify-center shrink-0">
                          {isImage ? (
                            <img src={item.url} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : isVideo ? (
                            <Film className="w-5 h-5 text-teal-500" />
                          ) : isPdf ? (
                            <FileText className="w-5 h-5 text-red-500" />
                          ) : (
                            <File className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-sm" title={item.name}>
                            {item.name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            {(item.size / 1024 / 1024).toFixed(2)} MB &bull; {new Date(item.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Right actions */}
                      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleCopyUrl(item.id, item.url)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                        >
                          {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDownload(item)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal & Previewer Component */}
      <AnimatePresence>
        {activeLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 md:p-12"
            onClick={() => setActiveLightbox(null)}
          >
            <button
              onClick={() => setActiveLightbox(null)}
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all cursor-pointer z-55"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Inner Box Content */}
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl z-52"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Media viewer left pane */}
              <div className="flex-1 bg-black/40 min-h-[300px] md:min-h-[450px] flex items-center justify-center relative p-4">
                {activeLightbox.type.startsWith('image/') ? (
                  <img
                    src={activeLightbox.url}
                    alt={activeLightbox.name}
                    className="max-h-[70vh] max-w-full object-contain rounded-xl"
                    referrerPolicy="no-referrer"
                  />
                ) : activeLightbox.type.startsWith('video/') ? (
                  <video
                    src={activeLightbox.url}
                    controls
                    autoPlay
                    className="max-h-[70vh] max-w-full rounded-xl"
                  />
                ) : activeLightbox.type === 'application/pdf' ? (
                  <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-950 text-white p-6 space-y-4">
                    <FileText className="w-16 h-16 text-red-500" />
                    <div className="text-center space-y-1">
                      <h4 className="text-sm font-black uppercase tracking-wider">{activeLightbox.name}</h4>
                      <p className="text-xs text-slate-400">PDF Document ({(activeLightbox.size / 1024 / 1024).toFixed(2)} MB)</p>
                    </div>
                    {activeLightbox.url.startsWith('data:') ? (
                      <p className="text-xs text-amber-500 font-bold bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-xl max-w-md text-center">
                        Note: This document is stored locally inside your browser's virtual storage. Click "Download File" to view/save the PDF externally.
                      </p>
                    ) : (
                      <iframe src={activeLightbox.url} className="w-full h-[300px] border border-slate-800 rounded-xl" title={activeLightbox.name} />
                    )}
                    <button
                      onClick={() => handleDownload(activeLightbox)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-white space-y-3">
                    <File className="w-16 h-16 text-teal-500 mx-auto" />
                    <p className="text-xs font-black uppercase tracking-wider">{activeLightbox.name}</p>
                    <p className="text-xs text-slate-400">Generic File ({(activeLightbox.size / 1024 / 1024).toFixed(2)} MB)</p>
                    <button
                      onClick={() => handleDownload(activeLightbox)}
                      className="px-4 py-2 bg-teal-600 hover:bg-teal-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Download File
                    </button>
                  </div>
                )}
              </div>

              {/* Sidebar right pane (Metadata details) */}
              <div className="w-full md:w-80 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-6 flex flex-col justify-between text-white space-y-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] bg-teal-500/10 border border-teal-500/20 text-teal-400 font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                      File Metadata
                    </span>
                    <h4 className="text-sm font-black uppercase mt-3 tracking-wider text-slate-100 break-all">
                      {activeLightbox.name}
                    </h4>
                  </div>

                  <div className="border-t border-slate-800 pt-3 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">File Size:</span>
                      <span className="font-bold text-slate-200">{(activeLightbox.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Folder:</span>
                      <span className="font-bold text-teal-400">{activeLightbox.folder}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Uploaded At:</span>
                      <span className="font-bold text-slate-200">{new Date(activeLightbox.created_at).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Uploader:</span>
                      <span className="font-bold text-slate-200">{activeLightbox.uploaded_by || 'Zainab Muhammad'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Type:</span>
                      <span className="font-bold text-slate-400 truncate max-w-[130px]" title={activeLightbox.type}>{activeLightbox.type}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-800 pt-4">
                  {mode === 'modal' && onSelect && (
                    <button
                      onClick={() => {
                        onSelect(activeLightbox.url, activeLightbox.name);
                        setActiveLightbox(null);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <span>Choose This Asset</span>
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleCopyUrl(activeLightbox.id, activeLightbox.url)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy File URL</span>
                  </button>
                  
                  <button
                    onClick={() => handleDownload(activeLightbox)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download File</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
