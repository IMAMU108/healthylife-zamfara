import React, { useState, useEffect } from 'react';
import { 
  Heart, AlertOctagon, HelpCircle, PhoneCall, Check, 
  X, Search, ChevronRight, ChevronLeft, Printer, Download, 
  Edit, Trash2, Plus, ArrowRight, BookOpen, Film
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { localDB, FirstAidGuide } from '../lib/supabase';

const EMERGENCY_HOTLINES = ['112', '08030000000 (Ministry of Health)', '08122334455 (Gusau FMC Emergency)'];

interface FirstAidViewProps {
  language: 'en' | 'ha';
  isAdminMode?: boolean;
}

export const FirstAidView: React.FC<FirstAidViewProps> = ({
  language,
  isAdminMode = false
}) => {
  const [guides, setGuides] = useState<FirstAidGuide[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuide, setSelectedGuide] = useState<FirstAidGuide | null>(null);
  
  // Interactive Wizard steps progress tracker
  const [currentWizardStep, setCurrentWizardStep] = useState(0);
  const [checkedWizardSteps, setCheckedWizardSteps] = useState<{ [key: number]: boolean }>({});

  // Admin Form states
  const [isEditing, setIsEditing] = useState(false);
  const [editingGuide, setEditingGuide] = useState<FirstAidGuide | null>(null);
  const [guideForm, setGuideForm] = useState<Partial<FirstAidGuide>>({});

  // Inputs for arrays in Admin forms
  const [stepInput, setStepInput] = useState('');
  const [doInput, setDoInput] = useState('');
  const [dontInput, setDontInput] = useState('');

  const loadGuides = () => {
    setGuides(localDB.getFirstAidGuides());
  };

  useEffect(() => {
    loadGuides();
  }, []);

  const translate = (enText: string, haText: string) => {
    return language === 'en' ? enText : haText;
  };

  const handlePrint = (_guide: FirstAidGuide) => {
    window.print();
  };

  // Admin Actions
  const handleDeleteGuide = (id: number) => {
    if (confirm(language === 'en' ? 'Are you sure you want to delete this guide permanently?' : 'Kuna son goge wannan littafin jagora?')) {
      localDB.deleteFirstAidGuide(id);
      loadGuides();
    }
  };

  const handleEditGuide = (guide: FirstAidGuide) => {
    setEditingGuide(guide);
    setGuideForm(guide);
    setIsEditing(true);
  };

  const handleOpenAddForm = () => {
    setEditingGuide(null);
    setGuideForm({
      title_en: '',
      title_ha: '',
      condition: 'Snakebite',
      steps_en: [],
      steps_ha: [],
      dos_en: [],
      dos_ha: [],
      donts_en: [],
      donts_ha: [],
      video_url: '',
      status: 'draft'
    });
    setIsEditing(true);
  };

  const [formLang, setFormLang] = useState<'en' | 'ha'>('en');

  const handleAddStep = () => {
    if (stepInput.trim() === '') return;
    const key = formLang === 'en' ? 'steps_en' : 'steps_ha';
    const current = (guideForm[key] as string[]) || [];
    setGuideForm({
      ...guideForm,
      [key]: [...current, stepInput.trim()]
    });
    setStepInput('');
  };

  const handleAddDo = () => {
    if (doInput.trim() === '') return;
    const key = formLang === 'en' ? 'dos_en' : 'dos_ha';
    const current = (guideForm[key] as string[]) || [];
    setGuideForm({
      ...guideForm,
      [key]: [...current, doInput.trim()]
    });
    setDoInput('');
  };

  const handleAddDont = () => {
    if (dontInput.trim() === '') return;
    const key = formLang === 'en' ? 'donts_en' : 'donts_ha';
    const current = (guideForm[key] as string[]) || [];
    setGuideForm({
      ...guideForm,
      [key]: [...current, dontInput.trim()]
    });
    setDontInput('');
  };

  const handleSaveGuide = (e: React.FormEvent) => {
    e.preventDefault();

    const finalData = {
      ...guideForm,
      condition: guideForm.condition || 'Bleeding',
      steps_en: guideForm.steps_en || [],
      steps_ha: guideForm.steps_ha || [],
      dos_en: guideForm.dos_en || [],
      dos_ha: guideForm.dos_ha || [],
      donts_en: guideForm.donts_en || [],
      donts_ha: guideForm.donts_ha || [],
      video_url: guideForm.video_url || '',
      status: guideForm.status || 'draft'
    } as Omit<FirstAidGuide, 'id' | 'created_at'>;

    if (editingGuide) {
      localDB.updateFirstAidGuide(editingGuide.id, finalData);
    } else {
      localDB.addFirstAidGuide(finalData);
    }

    setIsEditing(false);
    setEditingGuide(null);
    setGuideForm({});
    loadGuides();
  };

  // Filter guides
  const filteredGuides = guides.filter(item => {
    if (!isAdminMode && item.status !== 'published') return false;
    
    return (
      item.title_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title_ha.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.condition.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Render Admin View Mode
  if (isAdminMode) {
    if (isEditing) {
      return (
        <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                {editingGuide ? 'Edit First Aid Guide' : 'Create First Aid Guide'}
              </h3>
              <p className="text-xs text-slate-500">Formulate instant-response instructions for critical situations.</p>
            </div>
            <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-100 text-slate-500 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveGuide} className="space-y-6">
            <div className="flex justify-end gap-1.5 border-b pb-3">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase self-center">Editing Language:</span>
              <button
                type="button"
                onClick={() => setFormLang('en')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${formLang === 'en' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setFormLang('ha')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${formLang === 'ha' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                Hausa
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Guide Title (English)</label>
                <input
                  type="text"
                  value={guideForm.title_en || ''}
                  onChange={(e) => setGuideForm({ ...guideForm, title_en: e.target.value })}
                  placeholder="E.g., Snakebite Response"
                  className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Guide Title (Hausa)</label>
                <input
                  type="text"
                  value={guideForm.title_ha || ''}
                  onChange={(e) => setGuideForm({ ...guideForm, title_ha: e.target.value })}
                  placeholder="Kula da Cizon Maciji"
                  className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Emergency Condition</label>
                <input
                  type="text"
                  value={guideForm.condition || ''}
                  onChange={(e) => setGuideForm({ ...guideForm, condition: e.target.value })}
                  placeholder="E.g., Snakebite, Poisoning, Choking"
                  className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Publishing Status</label>
                <select
                  value={guideForm.status || 'draft'}
                  onChange={(e) => setGuideForm({ ...guideForm, status: e.target.value as any })}
                  className="w-full px-4 py-2 border rounded-xl text-xs font-bold text-slate-700 bg-slate-50"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            {/* Video instruction url */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase">Informational Video URL (Optional)</label>
              <input
                type="text"
                value={guideForm.video_url || ''}
                onChange={(e) => setGuideForm({ ...guideForm, video_url: e.target.value })}
                placeholder="E.g., YouTube URL, direct MP4 link"
                className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
              />
            </div>

            {/* Steps adding */}
            <div className="p-4 bg-slate-50 border rounded-2xl space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase block">
                Response Steps List ({formLang.toUpperCase()})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={stepInput}
                  onChange={(e) => setStepInput(e.target.value)}
                  placeholder="Define sequential responsive step..."
                  className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                />
                <button type="button" onClick={handleAddStep} className="px-4 py-1.5 bg-teal-600 text-white rounded-xl text-xs font-black uppercase cursor-pointer">+</button>
              </div>
              <ol className="space-y-1 pl-4 list-decimal text-xs font-semibold text-slate-700 max-h-36 overflow-y-auto">
                {((formLang === 'en' ? guideForm.steps_en : guideForm.steps_ha) || []).map((st, idx) => (
                  <li key={idx} className="p-1 border-b flex justify-between">
                    <span>{st}</span>
                    <button type="button" onClick={() => {
                      const key = formLang === 'en' ? 'steps_en' : 'steps_ha';
                      const filtered = (guideForm[key] || []).filter((_, i) => i !== idx);
                      setGuideForm({ ...guideForm, [key]: filtered });
                    }} className="text-red-500 hover:underline text-[9px] font-bold">Delete</button>
                  </li>
                ))}
              </ol>
            </div>

            {/* Dos & Donts columns side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-emerald-50/30 border border-emerald-100 rounded-2xl space-y-3">
                <label className="text-[10px] font-black text-emerald-700 uppercase block">What to DO (Dos) ({formLang.toUpperCase()})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={doInput}
                    onChange={(e) => setDoInput(e.target.value)}
                    placeholder="E.g., Keep patient calm..."
                    className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                  />
                  <button type="button" onClick={handleAddDo} className="px-3 bg-emerald-600 text-white rounded-xl text-xs font-black cursor-pointer">+</button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 max-h-32 overflow-y-auto">
                  {((formLang === 'en' ? guideForm.dos_en : guideForm.dos_ha) || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between bg-white border p-1 rounded">
                      <span>✅ {item}</span>
                      <button type="button" onClick={() => {
                        const key = formLang === 'en' ? 'dos_en' : 'dos_ha';
                        const filtered = (guideForm[key] || []).filter((_, i) => i !== idx);
                        setGuideForm({ ...guideForm, [key]: filtered });
                      }} className="text-red-500 text-[9px]">Remove</button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-red-50/30 border border-red-100 rounded-2xl space-y-3">
                <label className="text-[10px] font-black text-red-700 uppercase block">What NOT to Do (Don'ts) ({formLang.toUpperCase()})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={dontInput}
                    onChange={(e) => setDontInput(e.target.value)}
                    placeholder="E.g., Do NOT cut the wound..."
                    className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                  />
                  <button type="button" onClick={handleAddDont} className="px-3 bg-red-600 text-white rounded-xl text-xs font-black cursor-pointer">+</button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 max-h-32 overflow-y-auto">
                  {((formLang === 'en' ? guideForm.donts_en : guideForm.donts_ha) || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between bg-white border p-1 rounded">
                      <span>❌ {item}</span>
                      <button type="button" onClick={() => {
                        const key = formLang === 'en' ? 'donts_en' : 'donts_ha';
                        const filtered = (guideForm[key] || []).filter((_, i) => i !== idx);
                        setGuideForm({ ...guideForm, [key]: filtered });
                      }} className="text-red-500 text-[9px]">Remove</button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-slate-500">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase">Save Guide</button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              First Aid Directories
            </h3>
            <p className="text-xs text-slate-500">Administer live emergency response tutorials.</p>
          </div>
          <button
            onClick={handleOpenAddForm}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-black uppercase cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Emergency Guide</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((g) => (
            <div key={g.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 flex justify-between items-center hover:shadow-xs transition-shadow">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-red-50 dark:bg-rose-950/40 text-red-600 dark:text-rose-400">
                  <AlertOctagon className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <span className="text-[8px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">{g.condition}</span>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">{g.title_en}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">{g.steps_en.length} Response Steps</p>
                </div>
              </div>

              <div className="flex gap-1.5">
                <button onClick={() => handleEditGuide(g)} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDeleteGuide(g.id)} className="p-2 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- PUBLIC DIRECTORY VIEW ---
  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 md:px-6">
      
      {/* Detail Overlay of Selected Emergency Guide */}
      <AnimatePresence>
        {selectedGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 overflow-y-auto p-4 md:p-12 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative"
            >
              {/* Emergency Banner Header */}
              <div className="bg-red-600 text-white p-6 md:p-8 flex items-center justify-between">
                <div className="space-y-1 flex-1">
                  <span className="text-[9px] bg-white/20 text-white font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {selectedGuide.condition} First Aid Action Plan
                  </span>
                  <h2 className="text-lg md:text-2xl font-black uppercase tracking-tight leading-tight">
                    {translate(selectedGuide.title_en, selectedGuide.title_ha)}
                  </h2>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePrint(selectedGuide)}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all cursor-pointer"
                    title="Print / Save Offline PDF Guide"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedGuide(null);
                      setCheckedWizardSteps({});
                      setCurrentWizardStep(0);
                    }}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Main Content Area: Interactive Step Wizard & Advice */}
              <div className="p-6 md:p-8 space-y-6">
                
                {/* 1. Step-by-Step Interactive response Wizard slider */}
                <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200/60 pb-3">
                    <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">
                      Step {currentWizardStep + 1} of {(language === 'en' ? selectedGuide.steps_en : selectedGuide.steps_ha).length}
                    </span>
                    <div className="flex gap-2 items-center">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">Mark Completed:</span>
                      <input
                        type="checkbox"
                        checked={!!checkedWizardSteps[currentWizardStep]}
                        onChange={(e) => setCheckedWizardSteps({ ...checkedWizardSteps, [currentWizardStep]: e.target.checked })}
                        className="w-4 h-4 text-emerald-600 rounded"
                      />
                    </div>
                  </div>

                  <div className="min-h-[110px] flex items-center">
                    <p className="text-sm md:text-base font-extrabold text-slate-800 dark:text-slate-200 leading-relaxed">
                      { (language === 'en' ? selectedGuide.steps_en : selectedGuide.steps_ha)[currentWizardStep] }
                    </p>
                  </div>

                  {/* Navigation step buttons */}
                  <div className="flex justify-between items-center pt-4 border-t border-slate-200/60">
                    <button
                      onClick={() => setCurrentWizardStep(prev => Math.max(0, prev - 1))}
                      disabled={currentWizardStep === 0}
                      className="flex items-center gap-1 px-3 py-1.5 border rounded-xl text-[10px] font-black uppercase text-slate-500 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{translate('Prev Step', 'Baya')}</span>
                    </button>

                    <div className="flex gap-1">
                      {(language === 'en' ? selectedGuide.steps_en : selectedGuide.steps_ha).map((_, idx) => (
                        <div
                          key={idx}
                          className={`w-2 h-2 rounded-full ${idx === currentWizardStep ? 'bg-red-600' : checkedWizardSteps[idx] ? 'bg-emerald-500' : 'bg-slate-200'}`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        const listLength = (language === 'en' ? selectedGuide.steps_en : selectedGuide.steps_ha).length;
                        setCurrentWizardStep(prev => Math.min(listLength - 1, prev + 1));
                      }}
                      disabled={currentWizardStep === (language === 'en' ? selectedGuide.steps_en : selectedGuide.steps_ha).length - 1}
                      className="flex items-center gap-1 px-4 py-1.5 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase disabled:opacity-40 cursor-pointer"
                    >
                      <span>{translate('Next Step', 'Gaba')}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2. DOs & DON'Ts Columns side-by-side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Dos */}
                  <div className="bg-emerald-50/10 dark:bg-emerald-950/5 border border-emerald-500/20 rounded-2xl p-4 md:p-5 space-y-3">
                    <h3 className="text-xs font-black text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>{translate('What you SHOULD DO', 'Abubuwan da yakamata a yi')}</span>
                    </h3>
                    <ul className="space-y-2 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {(language === 'en' ? selectedGuide.dos_en : selectedGuide.dos_ha).map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-emerald-500 font-bold shrink-0">&bull;</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Donts */}
                  <div className="bg-red-50/10 dark:bg-red-950/5 border border-red-500/20 rounded-2xl p-4 md:p-5 space-y-3">
                    <h3 className="text-xs font-black text-red-600 uppercase tracking-wider flex items-center gap-1">
                      <X className="w-4 h-4 text-red-500" />
                      <span>{translate('What NOT to DO', 'Abubuwan da KA KADA ka yi')}</span>
                    </h3>
                    <ul className="space-y-2 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {(language === 'en' ? selectedGuide.donts_en : selectedGuide.donts_ha).map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-red-500 font-bold shrink-0">&bull;</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Hotlines */}
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                    {translate('Still in Danger? Call Immediate Hotline:', 'Kira Lambobin gaggawa:')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {EMERGENCY_HOTLINES.map(hl => (
                      <a key={hl} href={`tel:${hl.split(' ')[0]}`} className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider">
                        Call {hl.split(' ')[0]}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Directory Title Section */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-[10px] bg-red-600 text-white font-extrabold uppercase px-3 py-1 rounded-full tracking-widest animate-pulse">
          {translate('EMERGENCY PREPAREDNESS', 'TAIMAKON GAGGAWA')}
        </span>
        <h2 className="text-2xl md:text-4xl font-black text-slate-950 dark:text-slate-50 uppercase tracking-tight font-display">
          {translate('First Aid Guide', 'Taimakon Gaggawa Na Farko')}
        </h2>
        <p className="text-xs md:text-sm text-slate-500 font-medium">
          {translate('Immediate responder manuals for localized accidents. Download offline sheets for emergency use.', 'Kalli yadda zaka ceci rayuwar mutum cikin gaggawa kafin zuwa asibiti.')}
        </p>
      </div>

      {/* Search Input bar */}
      <div className="relative w-full max-w-md mx-auto">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={translate('Search emergency condition (Snakebites, convulsion...)', 'Nemo taimakon gaggawa...')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-900 dark:text-slate-100 shadow-xs"
        />
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto pb-24">
        {filteredGuides.map((guide) => (
          <div
            key={guide.id}
            onClick={() => setSelectedGuide(guide)}
            className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500 rounded-3xl p-5 flex flex-col justify-between hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center border border-red-100 group-hover:scale-105 transition-transform shrink-0">
                <AlertOctagon className="w-6 h-6 animate-pulse" />
              </div>

              <div className="space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-red-600">{guide.condition} Emergency</span>
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight leading-snug">
                  {translate(guide.title_en, guide.title_ha)}
                </h3>
                <p className="text-xs text-slate-400">{(language === 'en' ? guide.steps_en : guide.steps_ha).length} interactive steps instructions.</p>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 pt-3 mt-4">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrint(guide);
                }}
                className="flex items-center gap-1 text-[9px] text-slate-500 hover:text-slate-800 font-bold uppercase tracking-wider"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Guide</span>
              </button>
              
              <span className="text-[10px] text-red-600 font-black uppercase tracking-wider flex items-center gap-0.5 group-hover:translate-x-1 transition-all">
                <span>Start Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
