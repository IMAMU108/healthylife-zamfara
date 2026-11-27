import React, { useState, useEffect } from 'react';
import { 
  Calendar, Award, Heart, Share2, MessageSquare, 
  Download, Play, ExternalLink, ChevronRight, Search, 
  SlidersHorizontal, X, ArrowLeft, Image as ImageIcon, 
  Film, FileText, PhoneCall, AlertCircle, Edit, Trash2, Plus, Check, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { localDB, Campaign, Article } from '../lib/supabase';
import { MediaLibrary } from './MediaLibrary';

// Category lists
const CAMPAIGN_CATEGORIES = [
  'Malaria Prevention',
  'Maternal Health',
  'Child Immunization',
  'Nutrition',
  'Hygiene',
  'Diabetes Awareness',
  'Hypertension',
  'Mental Health',
  'Breast Cancer',
  'Blood Donation',
  'World Health Day',
  'Environmental Health'
];

interface CampaignsViewProps {
  language: 'en' | 'ha';
  onViewArticle?: (id: number) => void;
  isAdminMode?: boolean;
}

export const CampaignsView: React.FC<CampaignsViewProps> = ({
  language,
  onViewArticle,
  isAdminMode = false
}) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 'active' | 'completed'>('active');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Admin states
  const [isAddingCampaign, setIsAddingCampaign] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [campaignForm, setCampaignForm] = useState<Partial<Campaign>>({});
  
  // Custom inputs for lists in form
  const [tipInput, setTipInput] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaTargetField, setMediaTargetField] = useState<'banner' | 'gallery' | 'pdf'>('banner');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadCampaigns = () => {
    setCampaigns(localDB.getCampaigns());
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Admin actions
  const handleDeleteCampaign = (id: number) => {
    if (confirm(language === 'en' ? 'Are you sure you want to delete this campaign permanently?' : 'Kuna son goge wannan yakin neman zabe har abada?')) {
      localDB.deleteCampaign(id);
      loadCampaigns();
    }
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setCampaignForm(campaign);
    setIsAddingCampaign(true);
  };

  const handleOpenAddForm = () => {
    setEditingCampaign(null);
    setCampaignForm({
      title_en: '',
      title_ha: '',
      description_en: '',
      description_ha: '',
      category: 'Malaria Prevention',
      status: 'draft',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      banner_image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80',
      objectives_en: '',
      objectives_ha: '',
      health_tips_en: [],
      health_tips_ha: [],
      gallery: [],
      videos: [],
      pdfs: [],
      related_articles: [],
      emergency_contacts: [],
      is_featured: false
    });
    setIsAddingCampaign(true);
  };

  const handleSaveCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalData = {
      ...campaignForm,
      category: campaignForm.category || 'Malaria Prevention',
      status: campaignForm.status || 'draft',
      start_date: campaignForm.start_date || new Date().toISOString().split('T')[0],
      end_date: campaignForm.end_date || new Date().toISOString().split('T')[0],
      banner_image: campaignForm.banner_image || '',
      objectives_en: campaignForm.objectives_en || '',
      objectives_ha: campaignForm.objectives_ha || '',
      health_tips_en: campaignForm.health_tips_en || [],
      health_tips_ha: campaignForm.health_tips_ha || [],
      gallery: campaignForm.gallery || [],
      videos: campaignForm.videos || [],
      pdfs: campaignForm.pdfs || [],
      related_articles: campaignForm.related_articles || [],
      emergency_contacts: campaignForm.emergency_contacts || [],
      is_featured: campaignForm.is_featured || false
    } as Omit<Campaign, 'id' | 'created_at'>;

    if (editingCampaign) {
      localDB.updateCampaign(editingCampaign.id, finalData);
    } else {
      localDB.addCampaign(finalData);
    }

    setIsAddingCampaign(false);
    setEditingCampaign(null);
    setCampaignForm({});
    loadCampaigns();
  };

  const handleAddTip = () => {
    if (tipInput.trim() === '') return;
    const key = editorLang === 'en' ? 'health_tips_en' : 'health_tips_ha';
    const current = (campaignForm[key] as string[]) || [];
    setCampaignForm({
      ...campaignForm,
      [key]: [...current, tipInput.trim()]
    });
    setTipInput('');
  };

  const handleRemoveTip = (idx: number) => {
    const key = editorLang === 'en' ? 'health_tips_en' : 'health_tips_ha';
    const current = (campaignForm[key] as string[]) || [];
    setCampaignForm({
      ...campaignForm,
      [key]: current.filter((_, i) => i !== idx)
    });
  };

  const handleAddContact = () => {
    if (contactInput.trim() === '') return;
    const current = campaignForm.emergency_contacts || [];
    setCampaignForm({
      ...campaignForm,
      emergency_contacts: [...current, contactInput.trim()]
    });
    setContactInput('');
  };

  const handleRemoveContact = (idx: number) => {
    const current = campaignForm.emergency_contacts || [];
    setCampaignForm({
      ...campaignForm,
      emergency_contacts: current.filter((_, i) => i !== idx)
    });
  };

  const [editorLang, setEditorLang] = useState<'en' | 'ha'>('en');

  // Filtering campaigns
  const filteredCampaigns = campaigns.filter(item => {
    // Admin sees drafts/archives too. Public sees published only
    if (!isAdminMode && item.status !== 'published') return false;

    const matchesSearch = 
      item.title_en.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.title_ha.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description_ha.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

    const now = new Date();
    const endDate = new Date(item.end_date);
    const isActive = endDate >= now;

    let matchesTime = true;
    if (timeFilter === 'active') matchesTime = isActive;
    else if (timeFilter === 'completed') matchesTime = !isActive;

    return matchesSearch && matchesCategory && matchesTime;
  });

  const translate = <T extends any>(enVal: T, haVal: T): T => {
    return language === 'en' ? enVal : haVal;
  };

  // Render Admin View Mode
  if (isAdminMode) {
    if (isAddingCampaign) {
      return (
        <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                {editingCampaign ? 'Edit Health Campaign' : 'Create New Campaign'}
              </h3>
              <p className="text-xs text-slate-500">Configure public wellness drives and resources.</p>
            </div>
            <button
              onClick={() => setIsAddingCampaign(false)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveCampaign} className="space-y-6">
            {/* Lang switcher for form lists */}
            <div className="flex justify-end gap-1.5 border-b border-slate-100 pb-3">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase self-center">Form Input Language:</span>
              <button
                type="button"
                onClick={() => setEditorLang('en')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${editorLang === 'en' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setEditorLang('ha')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${editorLang === 'ha' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                Hausa
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Titles */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Title (English)</label>
                <input
                  type="text"
                  value={campaignForm.title_en || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, title_en: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Title (Hausa)</label>
                <input
                  type="text"
                  value={campaignForm.title_ha || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, title_ha: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  required
                />
              </div>

              {/* Category & Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Category</label>
                <select
                  value={campaignForm.category || 'Malaria Prevention'}
                  onChange={(e) => setCampaignForm({ ...campaignForm, category: e.target.value as any })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                >
                  {CAMPAIGN_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Publishing Status</label>
                <select
                  value={campaignForm.status || 'draft'}
                  onChange={(e) => setCampaignForm({ ...campaignForm, status: e.target.value as any })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Start & End Dates */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Start Date</label>
                <input
                  type="date"
                  value={campaignForm.start_date || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, start_date: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">End Date</label>
                <input
                  type="date"
                  value={campaignForm.end_date || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, end_date: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  required
                />
              </div>
            </div>

            {/* Banner Image */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase flex justify-between">
                <span>Campaign Banner Image</span>
                <button
                  type="button"
                  onClick={() => {
                    setMediaTargetField('banner');
                    setMediaModalOpen(true);
                  }}
                  className="text-teal-600 hover:underline text-[9px] font-black uppercase cursor-pointer"
                >
                  Choose from Media Library
                </button>
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={campaignForm.banner_image || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, banner_image: e.target.value })}
                  placeholder="URL of banner image..."
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
                {campaignForm.banner_image && (
                  <img src={campaignForm.banner_image} className="w-16 h-10 object-cover rounded-lg border" alt="banner preview" />
                )}
              </div>
            </div>

            {/* Descriptions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Description (English)</label>
                <textarea
                  value={campaignForm.description_en || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, description_en: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Description (Hausa)</label>
                <textarea
                  value={campaignForm.description_ha || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, description_ha: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Objectives (English - Multi-line)</label>
                <textarea
                  value={campaignForm.objectives_en || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, objectives_en: e.target.value })}
                  placeholder="E.g., 1. Distribute bed nets.\n2. Do tests."
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Objectives (Hausa - Multi-line)</label>
                <textarea
                  value={campaignForm.objectives_ha || ''}
                  onChange={(e) => setCampaignForm({ ...campaignForm, objectives_ha: e.target.value })}
                  placeholder="Koyar da kowa."
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
            </div>

            {/* Tips additions */}
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border">
              <label className="text-[10px] font-black text-slate-500 uppercase block">
                Manage Health Tips ({editorLang.toUpperCase()})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tipInput}
                  onChange={(e) => setTipInput(e.target.value)}
                  placeholder={`Add a new ${editorLang === 'en' ? 'English' : 'Hausa'} health tip...`}
                  className="flex-1 px-3 py-1.5 bg-white border rounded-xl text-xs font-semibold text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddTip}
                  className="px-4 py-1.5 bg-teal-600 text-white rounded-xl text-xs font-black uppercase cursor-pointer"
                >
                  + Add
                </button>
              </div>

              <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                {((editorLang === 'en' ? campaignForm.health_tips_en : campaignForm.health_tips_ha) || []).map((tip, idx) => (
                  <li key={idx} className="flex justify-between items-center text-xs bg-white p-2 rounded-lg border">
                    <span>{tip}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTip(idx)}
                      className="text-red-500 font-extrabold hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Emergency Contacts */}
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border">
              <label className="text-[10px] font-black text-slate-500 uppercase block">
                Emergency Hotline Contacts
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  placeholder="Add contact number or hotline (e.g., 112, 080...)"
                  className="flex-1 px-3 py-1.5 bg-white border rounded-xl text-xs font-semibold text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddContact}
                  className="px-4 py-1.5 bg-teal-600 text-white rounded-xl text-xs font-black uppercase cursor-pointer"
                >
                  + Add Contact
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(campaignForm.emergency_contacts || []).map((ct, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border rounded-lg text-xs font-bold text-slate-700">
                    <span>{ct}</span>
                    <button type="button" onClick={() => handleRemoveContact(idx)} className="text-red-500 font-black cursor-pointer">x</button>
                  </span>
                ))}
              </div>
            </div>

            {/* Featured toggle */}
            <div className="flex items-center gap-2">
              <input
                id="feat-camp-toggle"
                type="checkbox"
                checked={campaignForm.is_featured || false}
                onChange={(e) => setCampaignForm({ ...campaignForm, is_featured: e.target.checked })}
                className="w-4 h-4 rounded text-teal-600"
              />
              <label htmlFor="feat-camp-toggle" className="text-[10px] font-black text-slate-600 uppercase cursor-pointer">
                Feature Campaign on Homepage Carousel
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                onClick={() => setIsAddingCampaign(false)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-slate-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase"
              >
                Save Campaign
              </button>
            </div>
          </form>

          {/* Media Modal */}
          <AnimatePresence>
            {mediaModalOpen && (
              <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="w-full max-w-4xl h-[80vh] rounded-3xl overflow-hidden shadow-2xl">
                  <MediaLibrary
                    mode="modal"
                    onSelect={(url) => {
                      if (mediaTargetField === 'banner') {
                        setCampaignForm({ ...campaignForm, banner_image: url });
                      }
                      setMediaModalOpen(false);
                    }}
                    onClose={() => setMediaModalOpen(false)}
                  />
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Health Campaigns Manager
            </h3>
            <p className="text-xs text-slate-500">Coordinate regional awareness programs and health tips.</p>
          </div>
          <button
            onClick={handleOpenAddForm}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Launch New Campaign</span>
          </button>
        </div>

        {/* Display Grid of campaigns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((camp) => {
            const isAct = new Date(camp.end_date) >= new Date();
            return (
              <div key={camp.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-3xl flex gap-4 hover:shadow-md transition-all">
                <img src={camp.banner_image} className="w-24 h-20 object-cover rounded-xl border shrink-0" alt="banner" />
                <div className="flex-1 min-w-0 space-y-1.5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-black uppercase tracking-widest text-teal-600">{camp.category}</span>
                      <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${isAct ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500'}`}>
                        {isAct ? 'Active' : 'Completed'}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                      {camp.title_en}
                    </h4>
                    <p className="text-[10px] text-slate-500 truncate">{camp.description_en}</p>
                  </div>

                  <div className="flex justify-between items-center border-t pt-2 mt-2">
                    <span className="text-[9px] text-slate-400 font-mono">End: {camp.end_date}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEditCampaign(camp)}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCampaign(camp.id)}
                        className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- PUBLIC PORTAL VIEW ---
  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 md:px-6">
      
      {/* Detail Page Overlay */}
      <AnimatePresence>
        {selectedCampaign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 overflow-y-auto p-4 md:p-10 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden max-w-4xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative"
            >
              {/* Image banner */}
              <div className="h-64 md:h-80 relative overflow-hidden bg-slate-100">
                <img src={selectedCampaign.banner_image} className="w-full h-full object-cover" alt="banner" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                
                <button
                  onClick={() => setSelectedCampaign(null)}
                  className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 rounded-full text-white transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                  <span className="text-[10px] bg-teal-500 text-white font-extrabold uppercase px-3 py-1 rounded-full tracking-widest">
                    {selectedCampaign.category}
                  </span>
                  <h2 className="text-xl md:text-3xl font-black uppercase tracking-tight leading-tight">
                    {translate(selectedCampaign.title_en, selectedCampaign.title_ha)}
                  </h2>
                  <div className="flex gap-4 items-center text-xs font-bold text-slate-300">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{selectedCampaign.start_date} to {selectedCampaign.end_date}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Main Content Areas */}
              <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left side detailed content */}
                <div className="md:col-span-2 space-y-6">
                  {/* General Overview description */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                      {translate('Campaign Overview', 'Bayani Gaba-daya')}
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 text-sm md:text-base leading-relaxed">
                      {translate(selectedCampaign.description_en, selectedCampaign.description_ha)}
                    </p>
                  </div>

                  {/* Objectives list */}
                  {selectedCampaign.objectives_en && (
                    <div className="space-y-2 bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Award className="w-4 h-4 text-teal-600" />
                        <span>{translate('Primary Objectives', 'Muhimman Manufofi')}</span>
                      </h3>
                      <div className="text-xs md:text-sm text-slate-600 dark:text-slate-400 whitespace-pre-line leading-relaxed font-semibold">
                        {translate(selectedCampaign.objectives_en, selectedCampaign.objectives_ha)}
                      </div>
                    </div>
                  )}

                  {/* Practical tips checklist */}
                  {(translate(selectedCampaign.health_tips_en, selectedCampaign.health_tips_ha) || []).length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-teal-600" />
                        <span>{translate('Actionable Wellness Advice', 'Shawarwarin Lafiya')}</span>
                      </h3>
                      <div className="space-y-2">
                        {(translate(selectedCampaign.health_tips_en, selectedCampaign.health_tips_ha) || []).map((tip, idx) => (
                          <div key={idx} className="flex gap-2 bg-teal-50/10 dark:bg-teal-950/5 border border-teal-500/20 rounded-2xl p-4">
                            <div className="p-1 rounded-lg bg-teal-600 text-white shrink-0 self-start">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Related Articles links */}
                  {selectedCampaign.related_articles && selectedCampaign.related_articles.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                        {translate('Related Educational Reading', 'Abubuwan Karantawa')}
                      </h3>
                      <div className="space-y-2">
                        {selectedCampaign.related_articles.map(artId => (
                          <button
                            key={artId}
                            onClick={() => {
                              setSelectedCampaign(null);
                              onViewArticle?.(artId);
                            }}
                            className="w-full flex items-center justify-between p-3 border hover:border-teal-500 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-left text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                          >
                            <span>Read Article {artId}</span>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right sidebar contacts, PDFs and sharing */}
                <div className="space-y-6">
                  {/* Share buttons */}
                  <div className="bg-slate-50 dark:bg-slate-950/30 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-3">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <Share2 className="w-3.5 h-3.5 text-teal-600" />
                      <span>{translate('Share Campaign', 'Raba Labari')}</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleCopyLink}
                        className="flex items-center justify-center gap-1.5 py-2 border rounded-xl text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <ExternalLink className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                      </button>
                      <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(translate(selectedCampaign.title_en, selectedCampaign.title_ha))}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>

                  {/* Hotlines */}
                  {selectedCampaign.emergency_contacts && selectedCampaign.emergency_contacts.length > 0 && (
                    <div className="bg-red-50/50 dark:bg-red-950/10 border border-red-200/50 rounded-2xl p-4 space-y-3">
                      <h4 className="text-[10px] font-black text-red-700 dark:text-red-400 uppercase tracking-widest flex items-center gap-1">
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{translate('Active Call Lines', 'Kira Lambobin Gaggawa')}</span>
                      </h4>
                      <div className="space-y-2">
                        {selectedCampaign.emergency_contacts.map((contact, cIdx) => (
                          <a
                            key={cIdx}
                            href={`tel:${contact}`}
                            className="flex items-center gap-2 p-2 bg-white dark:bg-slate-900 border border-red-100 dark:border-red-950/60 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-red-500 transition-colors"
                          >
                            <PhoneCall className="w-3.5 h-3.5 text-red-600" />
                            <span>{contact}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Disclaimer banner */}
                  <div className="bg-slate-100 dark:bg-slate-950 p-4 border rounded-xl flex gap-2">
                    <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed tracking-wider">
                      {translate('Disseminated by HealthyLife Zamfara in cooperation with FMC Gusau & Ministry of Health Zamfara.', 'HealthyLife Zamfara tare da hadin gwiwar FMC Gusau ne suka yada wannan.')}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header view title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-[10px] bg-teal-500/10 text-teal-600 dark:text-teal-400 font-extrabold uppercase px-3 py-1 rounded-full tracking-widest">
          {translate('ZAMFARA PUBLIC DRIVES', 'YAKIN LAFIYA A ZAMFARA')}
        </span>
        <h2 className="text-2xl md:text-4xl font-black text-slate-950 dark:text-slate-50 uppercase tracking-tight font-display">
          {translate('Health Awareness Campaigns', 'Yakin Neman Rigakafin Cututtuka')}
        </h2>
        <p className="text-xs md:text-sm text-slate-500 font-medium">
          {translate('Explore active localized initiatives designed to prevent epidemics, promote nutrition, and protect communities.', 'Kalli shirye-shiryen da muke yi a duk fadin jihar don tabbatar da tsafta da kare kai.')}
        </p>
      </div>

      {/* Public Search Filter Controls */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-3xl flex flex-col md:flex-row gap-4 justify-between items-center max-w-4xl mx-auto shadow-xs">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={translate('Search campaigns...', 'Nemo yakin lafiya...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            <option value="all">{translate('All Categories', 'Duk Rukuni')}</option>
            {CAMPAIGN_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>

          <div className="flex border rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900 dark:border-slate-800">
            <button
              onClick={() => setTimeFilter('active')}
              className={`px-3 py-1.5 text-xs font-black uppercase tracking-wider cursor-pointer ${timeFilter === 'active' ? 'bg-teal-600 text-white' : 'text-slate-500'}`}
            >
              {translate('Active', 'Masu Gudana')}
            </button>
            <button
              onClick={() => setTimeFilter('completed')}
              className={`px-3 py-1.5 text-xs font-black uppercase tracking-wider cursor-pointer ${timeFilter === 'completed' ? 'bg-teal-600 text-white' : 'text-slate-500'}`}
            >
              {translate('Completed', 'Wadanda suka kare')}
            </button>
          </div>
        </div>
      </div>

      {/* Campaigns Listing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto pb-24">
        {filteredCampaigns.map((camp) => (
          <div
            key={camp.id}
            onClick={() => setSelectedCampaign(camp)}
            className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
          >
            <div className="h-44 relative overflow-hidden bg-slate-100">
              <img src={camp.banner_image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" alt="banner" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <span className="absolute top-3 left-3 text-[8px] bg-teal-600 text-white font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider">
                {camp.category}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight leading-snug">
                  {translate(camp.title_en, camp.title_ha)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {translate(camp.description_en, camp.description_ha)}
                </p>
              </div>

              <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 pt-3">
                <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1 font-bold">
                  <Calendar className="w-3 h-3" />
                  <span>Until {camp.end_date}</span>
                </span>
                <span className="text-[10px] text-teal-600 font-black uppercase tracking-wider flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                  <span>{translate('Learn More', 'Koyi Karatu')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

// Rotating featured campaigns carousel component for the Homepage
export const FeaturedCampaignsCarousel: React.FC<{ language: 'en' | 'ha'; onViewCampaign: (camp: Campaign) => void }> = ({
  language,
  onViewCampaign
}) => {
  const [featured, setFeatured] = useState<Campaign[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // Get campaigns that are featured and published
    const list = localDB.getCampaigns().filter(c => c.is_featured && c.status === 'published');
    setFeatured(list);
  }, []);

  useEffect(() => {
    if (featured.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % featured.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [featured]);

  if (featured.length === 0) return null;

  const camp = featured[activeIndex];

  return (
    <div className="bg-slate-900 dark:bg-slate-950/80 text-white rounded-3xl overflow-hidden relative border border-slate-800 shadow-xl max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row min-h-[300px]">
        {/* Banner image */}
        <div className="w-full md:w-1/2 h-52 md:h-auto relative bg-slate-950">
          <img src={camp.banner_image} className="w-full h-full object-cover opacity-80" alt="campaign banner" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-900/40 to-slate-900 md:to-transparent" />
          <span className="absolute top-4 left-4 text-[8px] bg-teal-500 font-black uppercase tracking-widest px-3 py-1 rounded-full text-white">
            {camp.category}
          </span>
        </div>

        {/* Campaign content pane */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-[10px] text-teal-400 font-black uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
              <span>{language === 'en' ? 'Active Public Campaign' : 'Kamfen Din Lafiya'}</span>
            </span>
            <h3 className="text-lg md:text-2xl font-black uppercase tracking-tight leading-tight">
              {language === 'en' ? camp.title_en : camp.title_ha}
            </h3>
            <p className="text-xs md:text-sm text-slate-300 line-clamp-3 leading-relaxed">
              {language === 'en' ? camp.description_en : camp.description_ha}
            </p>
          </div>

          <div className="flex justify-between items-center border-t border-slate-800 pt-4">
            <span className="text-[9px] text-slate-400 font-mono font-bold">Ends: {camp.end_date}</span>
            <button
              onClick={() => onViewCampaign(camp)}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
            >
              {language === 'en' ? 'Access Campaign Hub' : 'Shiga Shafin Yakin'}
            </button>
          </div>
        </div>
      </div>

      {/* Manual Slide Toggles indicators */}
      {featured.length > 1 && (
        <div className="absolute bottom-4 left-6 flex gap-1 z-10">
          {featured.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`w-2.5 h-1.5 rounded-full transition-all cursor-pointer ${idx === activeIndex ? 'bg-teal-500 w-5' : 'bg-white/30'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
