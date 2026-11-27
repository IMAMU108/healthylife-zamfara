import React, { useState, useEffect } from 'react';
import { 
  Search, CheckCircle, AlertTriangle, ShieldAlert, BookOpen, 
  ChevronRight, Plus, Edit, Trash2, X, SlidersHorizontal, Info, Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { localDB, Medicine } from '../lib/supabase';

const MEDICINE_CATEGORIES = [
  'Antibiotics',
  'Antimalarials',
  'Analgesics',
  'Antihypertensives',
  'Antidiabetics',
  'Vaccines',
  'Maternity Care',
  'Nutrition Supplements'
];

interface MedicinesViewProps {
  language: 'en' | 'ha';
  isAdminMode?: boolean;
}

export const MedicinesView: React.FC<MedicinesViewProps> = ({
  language,
  isAdminMode = false
}) => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  // Admin States
  const [isEditing, setIsEditing] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [medicineForm, setMedicineForm] = useState<Partial<Medicine>>({});

  // Form Array lists
  const [formLang, setFormLang] = useState<'en' | 'ha'>('en');
  const [doseInput, setDoseInput] = useState('');
  const [sideInput, setSideInput] = useState('');
  const [contraInput, setContraInput] = useState('');
  const [interactInput, setInteractInput] = useState('');

  const loadMedicines = () => {
    setMedicines(localDB.getMedicines());
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  const translate = <T extends any>(enVal: T, haVal: T): T => {
    return language === 'en' ? enVal : haVal;
  };

  // Admin actions
  const handleDeleteMedicine = (id: number) => {
    if (confirm(language === 'en' ? 'Are you sure you want to delete this medicine monograph?' : 'Kuna son goge wannan bayanin maganin?')) {
      localDB.deleteMedicine(id);
      loadMedicines();
    }
  };

  const handleEditMedicine = (med: Medicine) => {
    setEditingMedicine(med);
    setMedicineForm(med);
    setIsEditing(true);
  };

  const handleOpenAddForm = () => {
    setEditingMedicine(null);
    setMedicineForm({
      brand_name: '',
      generic_name: '',
      category: 'Antimalarials',
      dosage_en: [],
      dosage_ha: [],
      side_effects_en: [],
      side_effects_ha: [],
      contraindications_en: [],
      contraindications_ha: [],
      interactions_en: [],
      interactions_ha: [],
      verified_by: 'FMC Gusau Pharmacy Board',
      status: 'draft'
    });
    setIsEditing(true);
  };

  const handleAddDose = () => {
    if (doseInput.trim() === '') return;
    const key = formLang === 'en' ? 'dosage_en' : 'dosage_ha';
    const current = (medicineForm[key] as string[]) || [];
    setMedicineForm({ ...medicineForm, [key]: [...current, doseInput.trim()] });
    setDoseInput('');
  };

  const handleAddSide = () => {
    if (sideInput.trim() === '') return;
    const key = formLang === 'en' ? 'side_effects_en' : 'side_effects_ha';
    const current = (medicineForm[key] as string[]) || [];
    setMedicineForm({ ...medicineForm, [key]: [...current, sideInput.trim()] });
    setSideInput('');
  };

  const handleAddContra = () => {
    if (contraInput.trim() === '') return;
    const key = formLang === 'en' ? 'contraindications_en' : 'contraindications_ha';
    const current = (medicineForm[key] as string[]) || [];
    setMedicineForm({ ...medicineForm, [key]: [...current, contraInput.trim()] });
    setContraInput('');
  };

  const handleAddInteract = () => {
    if (interactInput.trim() === '') return;
    const key = formLang === 'en' ? 'interactions_en' : 'interactions_ha';
    const current = (medicineForm[key] as string[]) || [];
    setMedicineForm({ ...medicineForm, [key]: [...current, interactInput.trim()] });
    setInteractInput('');
  };

  const handleSaveMedicine = (e: React.FormEvent) => {
    e.preventDefault();

    const finalData = {
      ...medicineForm,
      brand_name: medicineForm.brand_name || '',
      generic_name: medicineForm.generic_name || '',
      category: medicineForm.category || 'Antimalarials',
      dosage_en: medicineForm.dosage_en || [],
      dosage_ha: medicineForm.dosage_ha || [],
      side_effects_en: medicineForm.side_effects_en || [],
      side_effects_ha: medicineForm.side_effects_ha || [],
      contraindications_en: medicineForm.contraindications_en || [],
      contraindications_ha: medicineForm.contraindications_ha || [],
      interactions_en: medicineForm.interactions_en || [],
      interactions_ha: medicineForm.interactions_ha || [],
      verified_by: medicineForm.verified_by || 'FMC Gusau Pharmacy Board',
      status: medicineForm.status || 'draft'
    } as Omit<Medicine, 'id' | 'created_at'>;

    if (editingMedicine) {
      localDB.updateMedicine(editingMedicine.id, finalData);
    } else {
      localDB.addMedicine(finalData);
    }

    setIsEditing(false);
    setEditingMedicine(null);
    setMedicineForm({});
    loadMedicines();
  };

  // Filtering list
  const filteredMedicines = medicines.filter(med => {
    if (!isAdminMode && med.status !== 'published') return false;

    const matchesSearch = 
      med.brand_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'all' || med.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  // Admin render
  if (isAdminMode) {
    if (isEditing) {
      return (
        <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                {editingMedicine ? 'Edit Medicine Entry' : 'Create Medicine Monograph'}
              </h3>
              <p className="text-xs text-slate-500">Document dosage guidelines and drug safety cautions.</p>
            </div>
            <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-100 text-slate-500 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveMedicine} className="space-y-6">
            <div className="flex justify-end gap-1.5 border-b pb-3">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase self-center">Form Input Language:</span>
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
                <label className="text-[10px] font-black text-slate-500 uppercase">Brand Name</label>
                <input
                  type="text"
                  value={medicineForm.brand_name || ''}
                  onChange={(e) => setMedicineForm({ ...medicineForm, brand_name: e.target.value })}
                  placeholder="E.g., Coartem"
                  className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Generic Name</label>
                <input
                  type="text"
                  value={medicineForm.generic_name || ''}
                  onChange={(e) => setMedicineForm({ ...medicineForm, generic_name: e.target.value })}
                  placeholder="E.g., Artemether/Lumefantrine"
                  className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Category</label>
                <select
                  value={medicineForm.category || 'Antimalarials'}
                  onChange={(e) => setMedicineForm({ ...medicineForm, category: e.target.value as any })}
                  className="w-full px-4 py-2 border rounded-xl text-xs font-bold text-slate-700 bg-slate-50"
                >
                  {MEDICINE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Publishing Status</label>
                <select
                  value={medicineForm.status || 'draft'}
                  onChange={(e) => setMedicineForm({ ...medicineForm, status: e.target.value as any })}
                  className="w-full px-4 py-2 border rounded-xl text-xs font-bold text-slate-700 bg-slate-50"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">Verification Body Credentials</label>
                <input
                  type="text"
                  value={medicineForm.verified_by || ''}
                  onChange={(e) => setMedicineForm({ ...medicineForm, verified_by: e.target.value })}
                  placeholder="FMC Gusau Pharmacy Department"
                  className="w-full px-4 py-2 border rounded-xl text-xs font-semibold text-slate-900 bg-slate-50"
                />
              </div>
            </div>

            {/* Arrays section (Dosage, Side Effects) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dosage */}
              <div className="p-4 bg-slate-50 border rounded-2xl space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase block">Dosage Instructions ({formLang.toUpperCase()})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={doseInput}
                    onChange={(e) => setDoseInput(e.target.value)}
                    placeholder="E.g., Take 1 tablet twice daily..."
                    className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                  />
                  <button type="button" onClick={handleAddDose} className="px-3 bg-teal-600 text-white rounded-xl text-xs font-black cursor-pointer">+</button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 max-h-32 overflow-y-auto">
                  {((formLang === 'en' ? medicineForm.dosage_en : medicineForm.dosage_ha) || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between bg-white border p-1 rounded">
                      <span>{item}</span>
                      <button type="button" onClick={() => {
                        const key = formLang === 'en' ? 'dosage_en' : 'dosage_ha';
                        const filtered = (medicineForm[key] || []).filter((_, i) => i !== idx);
                        setMedicineForm({ ...medicineForm, [key]: filtered });
                      }} className="text-red-500 text-[9px] cursor-pointer">Remove</button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Side effects */}
              <div className="p-4 bg-slate-50 border rounded-2xl space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase block">Side Effects ({formLang.toUpperCase()})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sideInput}
                    onChange={(e) => setSideInput(e.target.value)}
                    placeholder="E.g., Nausea, Dizziness..."
                    className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                  />
                  <button type="button" onClick={handleAddSide} className="px-3 bg-teal-600 text-white rounded-xl text-xs font-black cursor-pointer">+</button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 max-h-32 overflow-y-auto">
                  {((formLang === 'en' ? medicineForm.side_effects_en : medicineForm.side_effects_ha) || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between bg-white border p-1 rounded">
                      <span>{item}</span>
                      <button type="button" onClick={() => {
                        const key = formLang === 'en' ? 'side_effects_en' : 'side_effects_ha';
                        const filtered = (medicineForm[key] || []).filter((_, i) => i !== idx);
                        setMedicineForm({ ...medicineForm, [key]: filtered });
                      }} className="text-red-500 text-[9px] cursor-pointer">Remove</button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contraindications */}
              <div className="p-4 bg-red-50/20 border border-red-100 rounded-2xl space-y-3">
                <label className="text-[10px] font-black text-red-700 uppercase block">Heavy Contraindications ({formLang.toUpperCase()})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={contraInput}
                    onChange={(e) => setContraInput(e.target.value)}
                    placeholder="E.g., Do not take if pregnant..."
                    className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                  />
                  <button type="button" onClick={handleAddContra} className="px-3 bg-red-600 text-white rounded-xl text-xs font-black cursor-pointer">+</button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 max-h-32 overflow-y-auto">
                  {((formLang === 'en' ? medicineForm.contraindications_en : medicineForm.contraindications_ha) || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between bg-white border p-1 rounded">
                      <span>{item}</span>
                      <button type="button" onClick={() => {
                        const key = formLang === 'en' ? 'contraindications_en' : 'contraindications_ha';
                        const filtered = (medicineForm[key] || []).filter((_, i) => i !== idx);
                        setMedicineForm({ ...medicineForm, [key]: filtered });
                      }} className="text-red-500 text-[9px] cursor-pointer">Remove</button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Food Interactions */}
              <div className="p-4 bg-amber-50/20 border border-amber-100 rounded-2xl space-y-3">
                <label className="text-[10px] font-black text-amber-700 uppercase block">Food/Herb Interactions ({formLang.toUpperCase()})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={interactInput}
                    onChange={(e) => setInteractInput(e.target.value)}
                    placeholder="E.g., Avoid drinking milk..."
                    className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-semibold text-slate-900 bg-white"
                  />
                  <button type="button" onClick={handleAddInteract} className="px-3 bg-amber-600 text-white rounded-xl text-xs font-black cursor-pointer">+</button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 max-h-32 overflow-y-auto">
                  {((formLang === 'en' ? medicineForm.interactions_en : medicineForm.interactions_ha) || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between bg-white border p-1 rounded">
                      <span>{item}</span>
                      <button type="button" onClick={() => {
                        const key = formLang === 'en' ? 'interactions_en' : 'interactions_ha';
                        const filtered = (medicineForm[key] || []).filter((_, i) => i !== idx);
                        setMedicineForm({ ...medicineForm, [key]: filtered });
                      }} className="text-red-500 text-[9px] cursor-pointer">Remove</button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-slate-500">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase">Save Monograph</button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 uppercase tracking-wider">
              Medicine Monographs Manager
            </h3>
            <p className="text-xs text-slate-500">Document local medical dispensaries drug-use cautions.</p>
          </div>
          <button
            onClick={handleOpenAddForm}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine Monograph</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {medicines.map((m) => (
            <div key={m.id} className="bg-white border rounded-3xl p-4 flex justify-between items-center hover:shadow-xs transition-shadow">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-teal-50 text-teal-600">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[8px] font-black uppercase tracking-wider text-teal-600">{m.category}</span>
                  <h4 className="text-xs font-extrabold text-slate-900">{m.brand_name} <span className="text-slate-400">({m.generic_name})</span></h4>
                  <p className="text-[10px] text-slate-400 font-mono">Verified by {m.verified_by}</p>
                </div>
              </div>

              <div className="flex gap-1.5">
                <button onClick={() => handleEditMedicine(m)} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDeleteMedicine(m.id)} className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- PUBLIC MEDICINES LIBRARY VIEW ---
  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 md:px-6">
      
      {/* Medicine Details Fact Sheet Modal Overlay */}
      <AnimatePresence>
        {selectedMedicine && (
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
              {/* Factsheet Header */}
              <div className="bg-teal-600 text-white p-6 md:p-8 flex items-center justify-between">
                <div>
                  <span className="text-[9px] bg-white/20 text-white font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {selectedMedicine.category} Monograph
                  </span>
                  <h2 className="text-xl md:text-3xl font-black uppercase tracking-tight mt-1 leading-none">
                    {selectedMedicine.brand_name}
                  </h2>
                  <p className="text-xs md:text-sm font-semibold text-teal-100 italic mt-1 font-mono">
                    Generic: {selectedMedicine.generic_name}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedMedicine(null)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Factsheet Body columns */}
              <div className="p-6 md:p-8 space-y-6">
                
                {/* 1. Heavy contraindications highlighted */}
                {(translate(selectedMedicine.contraindications_en, selectedMedicine.contraindications_ha) || []).length > 0 && (
                  <div className="bg-red-50 dark:bg-red-950/25 border border-red-200 dark:border-red-900/40 rounded-2xl p-4 flex gap-3">
                    <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-red-800 dark:text-red-400 uppercase tracking-wider">
                        {translate('CRITICAL SAFETY WARNINGS', 'HATTARA: KIYAYEWA GA LAFIYA')}
                      </h4>
                      <ul className="list-disc pl-4 text-xs font-bold text-slate-700 dark:text-red-300 space-y-1">
                        {(translate(selectedMedicine.contraindications_en, selectedMedicine.contraindications_ha) || []).map((contra, idx) => (
                          <li key={idx}>{contra}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Dosage instructions */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-teal-600" />
                      <span>{translate('Dosage Instructions', 'Jagorar Amfani')}</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {(translate(selectedMedicine.dosage_en, selectedMedicine.dosage_ha) || []).map((dose, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="text-teal-600 font-bold">&bull;</span>
                          <span>{dose}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Food and Drug Interactions */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <span>{translate('Food & Herb Interactions', 'Kiyaye Abinci da Ganyayyaki')}</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {(translate(selectedMedicine.interactions_en, selectedMedicine.interactions_ha) || []).map((inter, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="text-amber-500 font-bold">&bull;</span>
                          <span>{inter}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Side Effects list */}
                  <div className="space-y-3 md:col-span-2 border-t pt-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-teal-600" />
                      <span>{translate('Known Side Effects', 'Illolin Da Za A Iya Ji')}</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(translate(selectedMedicine.side_effects_en, selectedMedicine.side_effects_ha) || []).map((side, idx) => (
                        <span key={idx} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-900 border text-xs font-bold text-slate-700 dark:text-slate-300 rounded-lg">
                          {side}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* FMC Gusau Pharmacist Verification seal badge */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-950 flex items-center justify-center text-teal-600">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-teal-700 dark:text-teal-400">
                        PHARMACIST VERIFIED MONOGRAPH
                      </p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                        Certified by: {selectedMedicine.verified_by}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-[8px] max-w-xs text-slate-400 font-bold uppercase tracking-wide leading-relaxed">
                    CRITICAL NOTICE: Always consult with a licensed doctor or pharmacist at FMC Gusau or local health centers before starting any medication.
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Directory Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-[10px] bg-teal-500/10 text-teal-600 dark:text-teal-400 font-extrabold uppercase px-3 py-1 rounded-full tracking-widest">
          {translate('PHARMACEUTICAL INDEX', 'KUNDIN MAGUNGUNA')}
        </span>
        <h2 className="text-2xl md:text-4xl font-black text-slate-950 dark:text-slate-50 uppercase tracking-tight font-display">
          {translate('Medicine Library', 'Ma\'ajiyar Bayanan Magunguna')}
        </h2>
        <p className="text-xs md:text-sm text-slate-500 font-medium">
          {translate('Look up generic names, verified dosages, warning interactions, and side effects certified by local pharmacists.', 'Nemo sunayen magunguna, yadda ake amfani da su, da illolinsu tare da hadin gwiwar masana.')}
        </p>
      </div>

      {/* Interactive categorized folders */}
      <div className="flex overflow-x-auto gap-1.5 justify-start md:justify-center py-2 max-w-4xl mx-auto">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap cursor-pointer ${
            activeCategory === 'all' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'
          }`}
        >
          {translate('All Medicines', 'Duk Magunguna')}
        </button>
        {MEDICINE_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap cursor-pointer ${
              activeCategory === cat ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative w-full max-w-md mx-auto">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={translate('Search generic or brand names (Coartem, Metformin...)', 'Nemo magani anan...')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-900 dark:text-slate-100 shadow-xs"
        />
      </div>

      {/* Medicine Grid cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto pb-24">
        {filteredMedicines.map((med) => (
          <div
            key={med.id}
            onClick={() => setSelectedMedicine(med)}
            className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 hover:border-teal-500 hover:shadow-lg transition-all flex justify-between items-center cursor-pointer"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center border border-teal-100 shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>

              <div>
                <span className="text-[8px] font-black uppercase tracking-widest text-teal-600">{med.category}</span>
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight leading-snug">
                  {med.brand_name}
                </h3>
                <p className="text-xs text-slate-400 font-mono italic">Generic: {med.generic_name}</p>
              </div>
            </div>

            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
          </div>
        ))}
      </div>

    </div>
  );
};
