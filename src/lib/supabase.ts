import { createClient } from '@supabase/supabase-js';

// Retrieve environment variables
const SUPABASE_URL = ((import.meta as any).env?.VITE_SUPABASE_URL || (import.meta as any).env?.APP_URL || '').trim();
const SUPABASE_ANON_KEY = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '').trim();

// Check if credentials are fully configured
export const isSupabaseConfigured = 
  SUPABASE_URL.includes('supabase.co') && 
  SUPABASE_ANON_KEY.length > 20;

// Type definition for our application collections
export interface Profile {
  id: string;
  email: string;
  role: 'super_admin' | 'editor';
}

export interface Article {
  id: number;
  title_en: string;
  title_ha: string;
  content_en: string;
  content_ha: string;
  category: 'health_tips' | 'disease_prevention' | 'nutrition' | 'exercise' | 'medicine' | 'first_aid';
  author_id: string;
  author: string;
  created_at: string;
  
  // Advanced Multimedia CMS fields
  featured_image?: string;
  image_gallery?: string[];
  video_type?: 'upload' | 'embed' | 'none';
  video_url?: string;
  pdf_url?: string;
  attachments?: { name: string; size: number; type: string; url: string; }[];
  last_updated?: string;
  reading_time?: string;
  tags?: string[];
  is_featured?: boolean;
  status?: 'draft' | 'published' | 'scheduled' | 'archived';
  scheduled_at?: string;
  helpful_votes?: number;
  unhelpful_votes?: number;
  comments?: {
    id: number;
    user_name: string;
    email?: string;
    message: string;
    created_at: string;
  }[];
  
  // SEO Metadata
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string[];
  url_slug?: string;
  
  exercise_details?: {
    equipment?: string;
    duration?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    precautions?: string;
    instructions?: string;
    health_benefits?: string;
  };
  medicine_details?: {
    name?: string;
    purpose?: string;
    side_effects?: string;
    precautions?: string;
    storage?: string;
    disclaimer?: string;
  };
  first_aid_details?: {
    situation?: string;
    symptoms?: string;
    steps?: string;
    what_not_to_do?: string;
    when_to_seek_medical?: string;
  };
}

export interface HealthResource {
  id: number;
  title_en: string;
  title_ha: string;
  description_en: string;
  description_ha: string;
  file_name: string;
  file_size: number;
  file_type: string; // e.g. "pdf", "docx", "png"
  file_url: string; // base64 or sample URL
  category: 'brochures' | 'flyers' | 'posters' | 'infographics' | 'awareness' | 'research' | 'toolkits';
  created_at: string;
}

export interface MediaItem {
  id: string;
  name: string;
  size: number;
  type: string; // e.g. "image/png", "application/pdf"
  url: string; // base64 or sample URL
  created_at: string;
  folder?: string; // organization folder
  uploaded_by?: string; // Zainab Muhammad
}

export interface Hospital {
  id: number;
  name: string;
  location: string; // LGA or specific Address
  contact_number: string;
  services: string[];
  latitude?: number | null;
  longitude?: number | null;
}

export interface UserFeedback {
  id: number;
  user_name: string;
  email: string;
  message: string;
  is_resolved: boolean;
  created_at: string;
}

// Module 3: Health Campaign Schema
export interface Campaign {
  id: number;
  title_en: string;
  title_ha: string;
  description_en: string;
  description_ha: string;
  category: 'Malaria Prevention' | 'Maternal Health' | 'Child Immunization' | 'Nutrition' | 'Hygiene' | 'Diabetes Awareness' | 'Hypertension' | 'Mental Health' | 'Breast Cancer' | 'Blood Donation' | 'World Health Day' | 'Environmental Health';
  status: 'draft' | 'published' | 'scheduled' | 'archived';
  start_date: string;
  end_date: string;
  banner_image: string;
  objectives_en: string;
  objectives_ha: string;
  health_tips_en: string[];
  health_tips_ha: string[];
  gallery?: string[];
  videos?: string[];
  pdfs?: string[];
  related_articles?: number[];
  emergency_contacts?: string[];
  is_featured: boolean;
  scheduled_at?: string;
  created_at: string;
}

// Module 4: First Aid Guide Schema
export interface FirstAidGuide {
  id: number;
  title_en: string;
  title_ha: string;
  category: 'Burns' | 'Cuts' | 'Snake Bite' | 'Dog Bite' | 'Choking' | 'Fainting' | 'Heat Stroke' | 'Heat Exhaustion' | 'Electric Shock' | 'Poisoning' | 'Drowning' | 'Fractures' | 'Nosebleed' | 'Seizures' | 'Insect Stings';
  condition: string;
  status: 'draft' | 'published';
  featured_image: string;
  symptoms_en: string;
  symptoms_ha: string;
  causes_en: string;
  causes_ha: string;
  steps_en: string[];
  steps_ha: string[];
  dos_en: string[];
  dos_ha: string[];
  donts_en: string[];
  donts_ha: string[];
  emergency_numbers: string[];
  related_articles?: number[];
  pdf_url?: string;
  video_url?: string;
  is_featured: boolean;
  created_at: string;
}

// Module 5: Medicine Schema
export interface Medicine {
  id: number;
  brand_name: string;
  generic_name: string;
  category: 'Pain Relief' | 'Antibiotics' | 'Antimalarials' | 'Vitamins' | 'Cough Medicines' | 'Diabetes Medicines' | 'Blood Pressure Medicines' | 'Children\'s Medicines' | 'Women\'s Health' | 'Digestive Medicines' | 'First Aid Medicines';
  status: 'draft' | 'published';
  image: string;
  purpose_en: string;
  purpose_ha: string;
  common_uses_en: string;
  common_uses_ha: string;
  side_effects_en: string[];
  side_effects_ha: string[];
  warnings_en: string;
  warnings_ha: string;
  storage_en: string;
  storage_ha: string;
  dosage_en: string[];
  dosage_ha: string[];
  contraindications_en: string[];
  contraindications_ha: string[];
  interactions_en: string[];
  interactions_ha: string[];
  verified_by: string;
  faqs?: { question_en: string; question_ha: string; answer_en: string; answer_ha: string; }[];
  related_articles?: number[];
  related_first_aid?: number[];
  educational_videos?: string[];
  downloadable_pdfs?: string[];
  is_featured: boolean;
  created_at: string;
}

// Initial realistic data loaded into local simulation
const INITIAL_ARTICLES: Article[] = [
  {
    id: 1,
    title_en: "Preventing Malaria in Zamfara Communities",
    title_ha: "Rigakafin Zazzabin Cizon Sauro a Jihar Zamfara",
    content_en: `Malaria remains a significant public health challenge in Zamfara State. Fortunately, it is entirely preventable and treatable.\n\n### Key Prevention Strategies:\n1. **Use Insecticide-Treated Nets (ITNs):** Sleep under treated mosquito nets every night. Ensure nets are properly draped over beds to keep mosquitoes out.\n2. **Eliminate Standing Water:** Mosquitoes breed in stagnant water. Drain any puddles, cover open water containers, and clear blocked gutters around your household.\n3. **Apply Insect Repellent:** Use insect repellents on exposed skin, especially during dusk and dawn when mosquitoes are most active.\n4. **Get Tested Early:** If you or your child experience fever, chills, or headache, visit the nearest General Hospital or FMC Gusau immediately for a rapid diagnostic test. Early detection saves lives!`,
    content_ha: `Zazzabin cizon sauro babban kalubale ne ga lafiyar al'umma a jihar Zamfara. Abin farin ciki, ana iya yin rigakafinsa kuma ana iya warkar da shi gaba daya.\n\n### Muhimman Hanyoyin Rigakafi:\n1. **Amfani da Gidan Sauro mai Magani:** Ka kwana a cikin gidan sauro mai magani duk dare. Tabbatar an kafa shi da kyau.\n2. **Kawar da Ruwan da ke Kwance:** Sauro suna hayayyafa a cikin ruwa maras motsi. Tsaftace duk wani puddles, rufe kwantena na ruwa, da share magudanan ruwa.\n3. **Amfani da Maganin Shafa na Korar Sauro:** Shafa magungunan korar sauro a jikinka, musamman da yamma da sassafe.\n4. **Yin Gwaji da Wuri:** Idan kai ko yaronka kuna jin zazzabi ko ciwon kai, ziyarci babban asibiti mafi kusa don yin gwajin gaggawa. Gano cutar da wuri yana ceton rai!`,
    category: "disease_prevention",
    author_id: "admin-uuid-1",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    is_featured: true,
    url_slug: "preventing-malaria-zamfara",
    reading_time: "2 min read"
  },
  {
    id: 2,
    title_en: "Staying Hydrated and Healthy during the Harmattan",
    title_ha: "Kula da Shan Ruwa da Lafiya a Lokacin Hunturu da Hazo",
    content_en: `The Harmattan season in Zamfara brings cold, dry, and dusty winds. This dry climate can cause respiratory tract infections, dry skin, and dehydration.\n\n### Recommendations for Safety:\n- **Drink Abundant Clean Water:** Drink at least 2 to 3 liters of water daily to maintain metabolic hydration.\n- **Protect Your Airways:** Wear nose masks or cover your mouth with a clean scarf (Hijab or Alkyabba) when traveling outdoors, particularly on unpaved roads in Gusau or Tsafe.\n- **Moisturize Your Skin:** Use shea butter (Man Kadanya) or vaseline to protect your lips and skin from cracking.\n- **Keep Food Covered:** Wash fruits and vegetables thoroughly before consumption to clear dusty particles.`,
    content_ha: `Lokacin Hunturu da Hazo a Zamfara yana kawo sanyi da bushewar iska mai kura. Wannan yanayin na iya haifar da cututtukan sanyi, bushewar fata, da rashin ruwa a jiki.\n\n### Shawarwari don Tsira:\n- **Sha Ruwa Mai Tsafta sosai:** Sha akalla lita 2 zuwa 3 na ruwa kowace rana don kiyaye ruwa a jiki.\n- **Kiyaye Makogwaro da Hanci:** Sanya takunkumin hanci ko rufe baki da tsabtar mayafi lokacin fita waje, musamman a kan hanyoyin kura na Gusau ko Tsafe.\n- **Sanya wa Fata Danshi:** Yi amfani da Man Kadanya ko vaseline don kare lebe da fatarka daga tsagewa.\n- **Rufe Abincinka:** Wanke kayan lambu da 'ya'yan itace sosai kafin ci don wanke kura.`,
    category: "health_tips",
    author_id: "admin-uuid-1",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    url_slug: "staying-hydrated-harmattan",
    reading_time: "2 min read"
  },
  {
    id: 3,
    title_en: "Moringa (Zogale) - The Nutritional Powerhouse of the North",
    title_ha: "Zogale - Shuka mai Dimbin Albarka da Gina Jiki",
    content_en: `Moringa oleifera, locally known as *Zogale*, is extremely rich in essential vitamins, proteins, iron, and calcium. It is widely cultivated in Zamfara and is a low-cost, superfood solution to boost maternal and child health.\n\n### Nutritional Benefits of Zogale:\n* **Rich in Iron:** Helps prevent anemia, which is especially vital for pregnant women.\n* **High Antioxidants:** Boosts immunity and fights chronic inflammatory conditions.\n* **Rich in Calcium:** Supports bone development in growing children.\n\n### Quick Recipe:\nIncorporate fresh Zogale leaves into local soups (Miyan Zogale) or steam them with groundnut cake powder (Kuli-kuli) and tomatoes for a delicious salad (Kwado).`,
    content_ha: `Moringa oleifera, wacce aka fi sani da *Zogale*, tana da wadata sosai da mahimman bitamin, sunadarai, sinadarin iron, da calcium. Ana shuka ta sosai a Zamfara kuma hanya ce mai sauki don inganta lafiyar uwa da yaro.\n\n### Amfanin Zogale Ga Jiki:\n* **Wadata da Iron:** Yana taimakawa wajen rigakafin karancin jini, musamman ga mata masu juna biyu.\n* **Inganta Garkuwa:** Yana karfafa garkuwar jiki don yaki da cututtuka.\n* **Wadata da Calcium:** Yana tallafawa ci gaban kasusuwa a cikin yara.\n\n### Hanyar Shiri mai Sauri:\nSanya ganyen Zogale a cikin miya (Miyan Zogale) ko a turara shi da garin kuli-kuli da tumatur don yin kwadon zogale mai dadi.`,
    category: "nutrition",
    author_id: "admin-uuid-2",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    url_slug: "moringa-nutrition-powerhouse",
    reading_time: "3 min read"
  },
  {
    id: 4,
    title_en: "Importance of Postnatal Care Visits",
    title_ha: "Muhimmancin Ziyartar Asibiti Bayan Haihuwa",
    content_en: `Postnatal Care (PNC) is vital for the survival and well-being of both mothers and newborns. In Zamfara State, health centers offer free or heavily subsidized PNC services.\n\n### Why attend Postnatal Care?\n- **Monitor Newborn Health:** Track growth, verify hearing, and check for neonatal jaundice.\n- **Maternal Health Audit:** Ensure the mother is healing properly from labor and screen for post-birth complications.\n- **Immunization Schedules:** Get essential vaccines like BCG and Polio to shield your baby from infectious diseases.`,
    content_ha: `Kula da lafiya bayan haihuwa (PNC) yana da matukar muhimmanci ga rayuwa da jin dadin uwa da jariri. A jihar Zamfara, cibiyoyin lafiya suna ba da sabis na PNC kyauta ko kuma a farashi mai sauki.\n\n### Me yasa zaka halarci PNC?\n- **Kula da Lafiyar Jariri:** Duba girman jariri, da tantance lafiyarsa.\n- **Kula da Lafiyar Uwa:** Tabbatar uwa tana warkewa yadda ya kamata kuma a duba duk wata matsalar lafiya.\n- **Rigakafin Yara:** Karbar muhimman alluran rigakafi kamar BCG da Polio don kare jaririnku daga cututtuka.`,
    category: "health_tips",
    author_id: "admin-uuid-2",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    url_slug: "postnatal-care-visits",
    reading_time: "2 min read"
  },
  {
    id: 5,
    title_en: "Cardio Exercises for Vitality and Heart Health",
    title_ha: "Motsa Jiki Mai Kyau Domin Lafiyar Zuciya da Kuzari",
    content_en: `Cardiorespiratory exercise is one of the most effective ways to strengthen your heart muscle, reduce resting blood pressure, and boost mental clarity.\n\n### Why Cardio is Important:\n- **Strengthens Heart Muscle:** Increases pumping efficiency and cardiovascular capacity.\n- **Lowers Chronic Risk Factors:** Aids in managing blood sugar levels and preventing obesity.\n- **Enhances General Stamina:** Improves respiratory health and daily physical endurance.\n\n### Safety Guidelines:\n- Always warm up before starting high-intensity routines.\n- Monitor your heart rate and do not over-exert.\n- Hydrate with clean water continuously.`,
    content_ha: `Motsa jiki don lafiyar zuciya da numfashi yana daya daga cikin mafi kyawun hanyoyi don karfafa tsokar zuciya, rage hawan jini, da inganta kuzarin tunani.\n\n### Dalilin Da Ya Sa Cardio Ke Da Muhimmanci:\n- **Karfafa Tsokar Zuciya:** Yana kara ingancin bugun zuciya da karfin numfashi.\n- **Rage Hadarin Cututtuka:** Yana taimakawa wajen daidaita sinadarin sukari a jiki.\n- **Kara Kuzari Gaba-daya:** Yana inganta lafiyar numfashi da karfin jiki na yau da kullum.\n\n### Dokokin Tsaro:\n- Koyaushe dumi jikinka kafin fara motsa jiki mai tsanani.\n- Kula da bugun zuciyarka kuma kada ka wuce kima.\n- Sha ruwa mai tsafta akai-akai kafin motsa jiki da bayan motsa jiki.`,
    category: "exercise",
    author_id: "admin-uuid-1",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    featured_image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800",
    image_gallery: [
      "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=600"
    ],
    video_type: "embed",
    video_url: "https://www.youtube.com/watch?v=ml6cT4AZdqI",
    pdf_url: "https://example.com/cardio_heart_health_guide.pdf",
    attachments: [
      {
        name: "cardio_heart_health_guide.pdf",
        size: 1048576 * 1.8,
        type: "application/pdf",
        url: "https://example.com/cardio_heart_health_guide.pdf"
      }
    ],
    url_slug: "cardio-exercises-vitality-heart",
    reading_time: "4 min read",
    exercise_details: {
      equipment: "Yoga Mat / Workout Shoes",
      duration: "20-30 mins",
      difficulty: "medium",
      precautions: "Do not perform if you feel dizzy or short of breath. Keep a bottle of clean water nearby to avoid dehydration.",
      instructions: "1. Begin with a light 3-minute warm-up of marching in place.\n2. Proceed to 5 minutes of moderate pace jumping jacks.\n3. Perform 3 sets of 10 squats, ensuring your back remains straight.\n4. Cool down with 3 minutes of slow deep breathing and stretching.",
      health_benefits: "Improves cardiovascular efficiency, lowers blood pressure, enhances mental mood, and boosts immune system."
    }
  },
  {
    id: 6,
    title_en: "Essential Safety Guide for Paracetamol Usage",
    title_ha: "Jagorar Kare Kai kan Amfani da Paracetamol",
    content_en: `Paracetamol (also known as acetaminophen) is one of the most common over-the-counter medications used to manage pain and reduce fever. However, improper use can lead to severe complications, particularly liver damage.\n\n### Proper Usage Guidelines:\n- **Observe Dosage Limits:** Always take the correct dose based on age and body weight.\n- **Avoid Duplication:** Double-check ingredients on other medications to ensure you are not taking multiple products containing paracetamol.\n- **Seek Professional Care:** If pain persists for more than 5 days or fever lasts more than 3 days, consult a qualified medical professional at Yeriman Bakura Specialist Hospital.`,
    content_ha: `Paracetamol magani ne na kowa da ake amfani da shi don rage zafi da zazzabi. Amma, amfani da shi ta hanyar da ba ta dace ba na iya haifar da mummunar matsala ga hanta.\n\n### Dokokin Amfani Da Kyau:\n- **Kiyaye Ka'idar Kashi:** Koyaushe sha daidai gwargwadon shekaru da nauyin jiki.\n- **Hana Shigar da Magunguna Biyu:** Tabbatar ba ka shan wasu magunguna masu dauke da paracetamol a lokaci guda.\n- **Ziyarci Likita:** Idan zafi ya ci gaba sama da kwanaki 5 ko zazzabi kwanaki 3, tuntubi kwararrun asibiti don samun cikakken taimako.`,
    category: "medicine",
    author_id: "admin-uuid-1",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    featured_image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=800",
    image_gallery: [
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=600"
    ],
    video_type: "none",
    attachments: [
      {
        name: "paracetamol_usage_safety_handout.pdf",
        size: 1048576 * 1.2,
        type: "application/pdf",
        url: "https://example.com/paracetamol_usage_safety_handout.pdf"
      }
    ],
    url_slug: "paracetamol-usage-safety-guide",
    reading_time: "3 min read",
    medicine_details: {
      name: "Paracetamol (Acetaminophen)",
      purpose: "Relieving mild-to-moderate physical pain (headache, body ache) and reducing high fever.",
      side_effects: "Nausea, skin rashes, or liver toxicity in cases of overdose.",
      precautions: "Do not exceed 4000mg per 24 hours. Avoid regular alcohol consumption when taking this medicine.",
      storage: "Store in a cool, dry place below 30°C, away from direct sunlight and moisture. Keep out of reach of children.",
      disclaimer: "This medication profile is strictly for public health education. Always seek advice from a doctor, pharmacist, or registered nurse in Zamfara before administration."
    }
  },
  {
    id: 7,
    title_en: "First Aid for Active Bleeding and Wounds",
    title_ha: "Taimakon Gaggawa Domin Raunuka Masu Zub Da Jini",
    content_en: `Accidents can occur at home, in the workplace, or on transit. Knowing how to administer first aid for severe bleeding is a life-saving skill that every resident of Gusau, Zamfara should possess.\n\n### Primary Action Rules:\n1. **Maintain Calmness:** Act quickly but stay calm to reassure the injured victim.\n2. **Prioritize Safety:** If possible, wear protective gloves to prevent infection transmittal.\n3. **Continuous Support:** Do not leave the victim unattended while waiting for medical dispatch. Call the toll-free emergency hotline 112 immediately.`,
    content_ha: `Hatsari na iya faruwa a gida, wurin aiki, ko kan hanya. Sanin yadda ake ba da taimakon gaggawa ga rauni mai zubar da jini hanya ce ta ceton rai.\n\n### Dokokin Farko na Yin Taimako:\n1. **Kada Ka Firgita:** Yi aiki cikin sauri amma kwantar da hankalinka.\n2. **Kiyaye Lafiya:** Idan zai yiwu, sanya safar hannu don kariya daga kamuwa da cututtuka.\n3. **Taimako na Ci Gaba:** Kada ka bar wanda ya ji rauni shi kadai yayin jiran motar asibiti. Kira 112 gaggawa.`,
    category: "first_aid",
    author_id: "admin-uuid-1",
    author: "Zainab Muhammad",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
    featured_image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=800",
    image_gallery: [
      "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600"
    ],
    video_type: "embed",
    video_url: "https://www.youtube.com/watch?v=NxO5Lvgq8iw",
    attachments: [
      {
        name: "bleeding_control_first_aid_pocket_guide.pdf",
        size: 512 * 1024,
        type: "application/pdf",
        url: "https://example.com/bleeding_control_first_aid_pocket_guide.pdf"
      }
    ],
    url_slug: "first-aid-bleeding-wounds",
    reading_time: "4 min read",
    first_aid_details: {
      situation: "Severe Bleeding and Lacerations",
      symptoms: "Continuous blood flow, weakness, rapid pulse, pale skin, or confusion.",
      steps: "1. Apply direct pressure over the wound using a sterile gauze or clean cotton cloth.\n2. Maintain firm, steady pressure for at least 5-10 minutes without releasing.\n3. Elevate the injured body part above the heart level if no bones are broken.\n4. Apply a sterile bandage firmly but do not cut off circulation.\n5. Keep the victim warm and lying down.",
      what_not_to_do: "Do not wash large, deep wounds with water as it can wash away clotting factors. Do not remove any deeply impaled objects; secure them in place instead.",
      when_to_seek_medical: "Seek professional medical help immediately at FMC Gusau or the nearest General Hospital if bleeding does not stop after 15 minutes, if the wound is deep, exposes muscle or bone, or is caused by a dirty/rusty object."
    }
  }
];

const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 1,
    name: "Federal Medical Centre (FMC), Gusau",
    location: "Gusau LGA - Zaria Road, Gusau",
    contact_number: "+234 803 123 4567",
    services: ["Emergency Trauma Care", "Pediatrics & Neonatology", "Obstetrics & Gynecology", "General Surgery", "Immunizations", "Internal Medicine"],
    latitude: 12.1628,
    longitude: 6.6612
  },
  {
    id: 2,
    name: "Yeriman Bakura Specialist Hospital",
    location: "Gusau LGA - bypass Road, Gusau",
    contact_number: "+234 806 987 6543",
    services: ["Advanced Diagnostics", "Specialist Surgery", "Cardiology Clinic", "Intensive Care Unit (ICU)", "Physiotherapy"],
    latitude: 12.1812,
    longitude: 6.6495
  },
  {
    id: 3,
    name: "General Hospital, Kaura Namoda",
    location: "Kaura Namoda LGA - Along Shinkafi Road, Kaura Namoda",
    contact_number: "+234 703 555 4433",
    services: ["General Surgery", "Antenatal & Maternity Services", "Outpatient Ward", "Pharmacy", "Laboratory Diagnostics"],
    latitude: 12.5891,
    longitude: 6.5814
  },
  {
    id: 4,
    name: "General Hospital, Talata Mafara",
    location: "Talata Mafara LGA - Sokoto Road, Talata Mafara",
    contact_number: "+234 812 444 3322",
    services: ["24/7 Emergency Care", "Antenatal & Postnatal Care", "Immunization Clinic", "Malaria Ward", "Dental Unit"],
    latitude: 12.1284,
    longitude: 6.0615
  },
  {
    id: 5,
    name: "General Hospital, Tsafe",
    location: "Tsafe LGA - Gusau-Zaria Expressway, Tsafe",
    contact_number: "+234 902 333 1111",
    services: ["Emergency Trauma Care", "Maternity & Family Planning", "Pediatric Ward", "General Medicine"],
    latitude: 11.9567,
    longitude: 6.9022
  },
  {
    id: 6,
    name: "General Hospital, Shinkafi",
    location: "Shinkafi LGA - Sabon Gari Ward, Shinkafi",
    contact_number: "+234 809 222 8888",
    services: ["Outpatient Services", "Basic Surgery", "Antenatal Care", "Malaria Treatment"],
    latitude: 13.1524,
    longitude: 6.7725
  },
  {
    id: 7,
    name: "General Hospital, Maru",
    location: "Maru LGA - Behind LGA Secretariat, Maru",
    contact_number: "+234 805 777 6666",
    services: ["Maternal & Child Health", "Primary Health Clinic", "Emergency Unit", "Wards"],
    latitude: 12.0321,
    longitude: 6.4111
  }
];

const INITIAL_FEEDBACK: UserFeedback[] = [
  {
    id: 1,
    user_name: "Ibrahim Gusau",
    email: "ibrahim.gusau@example.com",
    message: "This platform is very helpful. Please translate more articles into Hausa so that our parents in rural communities can easily read the health tips. God bless you!",
    is_resolved: false,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    user_name: "Fatima Kaura",
    email: "fatima.kaura@example.com",
    message: "Can we get the list of immunization days for the General Hospital in Kaura Namoda? It will help us plan properly.",
    is_resolved: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const INITIAL_RESOURCES: HealthResource[] = [
  {
    id: 1,
    title_en: "Maternal Nutrition & Diet Guide",
    title_ha: "Jagorancin Abinci Ga Mata Masu Juna Biyu",
    description_en: "A comprehensive handbook for expecting mothers in Zamfara, outlining vital micro-nutrients, healthy local foods, and dietary plans.",
    description_ha: "Wani cikakken littafi na jagoranci ga mata masu juna biyu a Zamfara, wanda ke bayyana muhimman sinadirai da abincin gida.",
    file_name: "maternal_nutrition_guide_zamfara.pdf",
    file_size: 1048576 * 1.5,
    file_type: "pdf",
    file_url: "https://example.com/maternal_nutrition_guide_zamfara.pdf",
    category: "brochures",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    title_en: "Malaria Prevention & Insecticide Usage Poster",
    title_ha: "Takardar Rigakafin Zazzabin Cizon Sauro",
    description_en: "High-resolution printable infographic poster explaining how to safely install and preserve long-lasting treated bed nets.",
    description_ha: "Babban hoton bango mai saukin bugawa wanda ke bayyana yadda ake amfani da gidajen sauro masu magani lafiya.",
    file_name: "malaria_prevention_poster.png",
    file_size: 1048576 * 2.4,
    file_type: "png",
    file_url: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80",
    category: "posters",
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    title_en: "Water, Sanitation & Hygiene (WASH) Flyer",
    title_ha: "Littafin Tsaftar Ruwa Da Muhalli",
    description_en: "Essential community guidelines on household water treatment, hand washing procedures, and cholera prevention.",
    description_ha: "Muhimman jagororin al'umma kan tsaftace ruwan sha na gida da rigakafin cutar kwalara.",
    file_name: "wash_hygiene_flyer.pdf",
    file_size: 512 * 1024,
    file_type: "pdf",
    file_url: "https://example.com/wash_hygiene_flyer.pdf",
    category: "flyers",
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const INITIAL_MEDIA: MediaItem[] = [
  {
    id: "med-1",
    name: "maternal_care_banner.jpg",
    size: 786432,
    type: "image/jpeg",
    url: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    folder: "Campaign Banners",
    uploaded_by: "Zainab Muhammad"
  },
  {
    id: "med-2",
    name: "nutrition_moringa_leaves.jpg",
    size: 458752,
    type: "image/jpeg",
    url: "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&w=800&q=80",
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    folder: "Medicine Resources",
    uploaded_by: "Zainab Muhammad"
  },
  {
    id: "med-3",
    name: "malaria_nets_distribution.png",
    size: 1572864,
    type: "image/png",
    url: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    folder: "Article Images",
    uploaded_by: "Zainab Muhammad"
  },
  {
    id: "med-4",
    name: "maternal_guidebook.pdf",
    size: 1572864,
    type: "application/pdf",
    url: "https://example.com/maternal_nutrition_guide_zamfara.pdf",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    folder: "Documents",
    uploaded_by: "Zainab Muhammad"
  }
];

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 1,
    title_en: "Zamfara Malaria-Free Initiative",
    title_ha: "Yakin Neman Rigakafin Zazzabin Cizon Sauro",
    description_en: "Statewide distribution of treated insecticide nets, fumigation of drainage systems, and free rapid diagnostic testing across all 14 local governments in Zamfara State.",
    description_ha: "Rarraba gidajen sauro masu magani, fesa maganin kwari a magudanun ruwa, da gwajin zazzabi kyauta a daukacin kananan hukumomi 14 na jihar Zamfara.",
    category: "Malaria Prevention",
    status: "published",
    start_date: "2026-05-01",
    end_date: "2026-10-31",
    banner_image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80",
    objectives_en: "1. Distribute 500,000 insecticide-treated nets to vulnerable households.\n2. Provide free malaria testing and ACT treatments at rural primary health centers.\n3. Educate local communities on environmental sanitation and clearing stagnant water.",
    objectives_ha: "1. Rarraba gidajen sauro masu magani 500,000 ga gidajen da ke cikin hadari.\n2. Bayar da gwajin zazzabi kyauta da maganin ACT a cibiyoyin lafiya na karkara.\n3. Koyar da al'ummomin gida kan tsaftar muhalli da kawar da ruwan stagnant.",
    health_tips_en: [
      "Sleep under a treated insecticide net (ITN) every single night.",
      "Clear bushes and eliminate stagnant water puddles near your home to destroy breeding grounds.",
      "If you experience sudden fever or headache, get tested immediately within 24 hours."
    ],
    health_tips_ha: [
      "Kwana a cikin gidan sauro mai magani kowane dare don kare kanka.",
      "Yanke ciyayi da kawar da ruwan da ke kwance kusa da gida don hana sauro hayayyafa.",
      "Idan kana jin zazzabi ko ciwon kai, je asibiti domin ayi maka gwaji nan da sa'o'i 24."
    ],
    gallery: [
      "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600",
      "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&w=600"
    ],
    videos: ["https://www.youtube.com/watch?v=ml6cT4AZdqI"],
    pdfs: ["https://example.com/malaria_prevention_campaign.pdf"],
    related_articles: [1],
    emergency_contacts: ["Toll-free Hotline: 112", "FMC Gusau: 0803 123 4567"],
    is_featured: true,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    title_en: "Healthy Mothers, Safe Births Initiative",
    title_ha: "Uwaye Masu Lafiya, Haihuwa Cikin Aminci",
    description_en: "Mobilizing pregnant women for early antenatal care visits, providing free sterile delivery kits, and upgrading maternity clinics in rural LGAs.",
    description_ha: "Wayar da kan mata masu juna biyu don fara zuwa awo da wuri, ba da kayan haihuwa kyauta ga iyaye mata, da kuma gyara asibitocin karkara.",
    category: "Maternal Health",
    status: "published",
    start_date: "2026-06-01",
    end_date: "2026-12-31",
    banner_image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80",
    objectives_en: "1. Increase antenatal care attendance by 45% in rural communities.\n2. Educate mothers on Moringa nutritional supplementation to combat anemia.\n3. Distribute 10,000 sterile birth kits (Mama Kits) to rural mothers.",
    objectives_ha: "1. Kara yawan mata masu zuwa awo da kashi 45% a karkara.\n2. Koyar da iyaye mata amfanin zogale don magance karancin jini.\n3. Rarraba kayan haihuwa kyauta guda 10,000 ga uwaye a karkara.",
    health_tips_en: [
      "Attend at least 4 antenatal care visits during pregnancy.",
      "Incorporate local Moringa (Zogale) leaves into your daily meals for abundant iron.",
      "Identify your birth location and secure active emergency transport options in advance."
    ],
    health_tips_ha: [
      "Halarci awo akalla sau 4 yayin da kake da juna biyu.",
      "Sanya ganyen zogale a cikin abincinka na yau da kullum don samun karfe.",
      "Gano inda zaka haihu kuma ka shirya motar tafiya tun da wuri."
    ],
    gallery: [
      "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=600",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600"
    ],
    videos: ["https://www.youtube.com/watch?v=NxO5Lvgq8iw"],
    pdfs: ["https://example.com/safe_maternity_guide.pdf"],
    related_articles: [3, 4],
    emergency_contacts: ["Toll-free Hotline: 112", "Yeriman Bakura Specialist Hospital: 0806 987 6543"],
    is_featured: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const INITIAL_FIRST_AID: FirstAidGuide[] = [
  {
    id: 1,
    title_en: "Emergency Care for Burns & Scalds",
    title_ha: "Taimakon Gaggawa na Konewa da Wuta ko Ruwan Zafi",
    category: "Burns",
    condition: "Burns & Scalds",
    status: "published",
    featured_image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=800&q=80",
    symptoms_en: "Redness, swelling, localized burning pain, blisters, peeling skin, or white/charred tissue in severe burns.",
    symptoms_ha: "Ja launi, kumburi, zafi mai kuna, bororo, ko fatar da ta bare, ko naman da ya kone sosai.",
    causes_en: "Contact with fire, steam, hot liquids (water, tea, oil), chemical agents, or live electrical cables.",
    causes_ha: "Saduwa da wuta, tururi, ruwan zafi, mai mai zafi, sinadarai masu guba, ko wayoyin lantarki.",
    steps_en: [
      "Cool the burn immediately under cool, running tap water for 10-20 minutes. Do not use ice.",
      "Gently remove any tight clothing or jewelry near the burn area, but do not touch fabric stuck to the wound.",
      "Cover the wound loosely with a sterile, non-stick gauze bandage or clean plastic wrap.",
      "Administer a mild pain reliever (e.g., Paracetamol) to ease discomfort."
    ],
    steps_ha: [
      "Sanya wurin da ya kone a cikin ruwa mai sanyi na minti 10 zuwa 20. Kada ka sanya kankara.",
      "Cire tufafi ko kayan ado kusa da konewar a hankali, amma kada ka cire tufafin da suka manne.",
      "Rufe konewar a hankali da bandaji mai tsafta kuma maras mannewa.",
      "Sha maganin rage zafi (kamar Paracetamol) don kwantar da radadi."
    ],
    dos_en: [
      "Cool under running water immediately.",
      "Remove tight jewelry or rings before swelling starts.",
      "Cover loosely with sterile non-stick dressing."
    ],
    dos_ha: [
      "Sanya ruwa mai sanyi a konewar nan da nan.",
      "Cire zobe ko mundaye kafin wurin ya kumbura.",
      "Rufe da bandaji maras mannewa a hankali."
    ],
    donts_en: [
      "Do NOT apply butter, toothpaste, or grease.",
      "Do NOT pop or break blisters.",
      "Do NOT use ice on the burn."
    ],
    donts_ha: [
      "KADA KA shafa man shanu, danyen kwai, ko danyen toka.",
      "KADA KA fasa bororo da kanka.",
      "KADA KA sanya kankara a jiki."
    ],
    emergency_numbers: ["112", "0803 123 4567"],
    related_articles: [6],
    pdf_url: "https://example.com/burns_first_aid_guide.pdf",
    video_url: "https://www.youtube.com/watch?v=ml6cT4AZdqI",
    is_featured: true,
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    title_en: "First Aid for Venomous Snake Bites",
    title_ha: "Taimakon Gaggawa na Cizon Maciji",
    category: "Snake Bite",
    condition: "Snake Bite",
    status: "published",
    featured_image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80",
    symptoms_en: "Two distinct puncture wounds (fang marks), swelling, severe localized pain, rapid heart rate, weakness, dizziness, or bleeding from the bite wound.",
    symptoms_ha: "Gurin hakora biyu, kumburi, zafi mai tsanani, bugun zuciya da sauri, jiri, ko zubar jini.",
    causes_en: "Accidental encounters with venomous snakes (such as saw-scaled carpet vipers or cobras) in farms, paths, or dark spots.",
    causes_ha: "Haduwa da macizai masu dafi (kamar kuza ko kobra) a gona, daji, ko lunguna masu duhu.",
    steps_en: [
      "Keep the patient absolutely calm and completely still. Movement speeds up the circulation of the venom.",
      "Keep the bitten limb at or slightly below the level of the heart.",
      "Clean the bite area gently with water, but do not scrub or press.",
      "Remove tight rings, bracelets, or clothing as swelling will occur rapidly.",
      "Immobilize the limb using a soft splint or light wrapping bandage."
    ],
    steps_ha: [
      "Kwantar da hankalin wanda aka ciza kuma ka hana shi motsi don hana dafin yaduwa.",
      "Sanya kafar ko hannun da aka ciza ya kasance kasa da zuciya.",
      "Wanke wurin da aka ciza a hankali da ruwa.",
      "Cire zobe ko mundaye kafin wurin ya kumbura.",
      "Daure hannun ko kafar da kyau don hana motsi."
    ],
    dos_en: [
      "Keep patient completely calm and still.",
      "Remove rings and tight clothing.",
      "Immobilize the bitten limb below heart level."
    ],
    dos_ha: [
      "Kwantar da hankalin mara lafiya.",
      "Cire dukkan zobe ko mundaye da sauri.",
      "Sanya kafar ko hannu kasa da saitin zuciya."
    ],
    donts_en: [
      "Do NOT cut the bite wound.",
      "Do NOT suck out venom with your mouth.",
      "Do NOT apply tourniquets or tight strings."
    ],
    donts_ha: [
      "KADA KA yanke wurin da aka ciza.",
      "KADA KA tsotse dafin da bakinka.",
      "KADA KA daure shi da igiya mai tsanani."
    ],
    emergency_numbers: ["112", "0803 123 4567"],
    related_articles: [],
    is_featured: true,
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    title_en: "First Aid for Choking (Heimlich Maneuver)",
    title_ha: "Taimakon Gaggawa Lokacin Da Wani Abu Ya Shake Makogwaro",
    category: "Choking",
    condition: "Choking",
    status: "published",
    featured_image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=800&q=80",
    symptoms_en: "Inability to speak, cry out, or breathe, gasping, hands clutching the throat (universal sign of choking), skin/lips turning blue.",
    symptoms_ha: "Rashin iya magana ko numfashi, shako makogwaro da hannu guda biyu, lebe ko fuska na canza launi zuwa baki ko shudi.",
    causes_en: "Food (especially large pieces of meat or hard candy) or small objects becoming lodged in the windpipe.",
    causes_ha: "Abinci (kamar kashi ko guntun nama) ko kananan abubuwa da suka shige cikin hanyar numfashi.",
    steps_en: [
      "Stand behind the choking person. Wrap your arms around their waist.",
      "Make a fist with one hand. Place the thumb side of your fist slightly above the person's navel, well below the breastbone.",
      "Grasp your fist with your other hand. Press hard into the abdomen with a quick upward thrust—as if trying to lift the person up.",
      "Perform 5 abdominal thrusts (Heimlich maneuver). If they are still choking, alternate between 5 back blows and 5 abdominal thrusts."
    ],
    steps_ha: [
      "Tsaya a bayan wanda ya shake. Sanya hannayenka a kugu.",
      "Dunkule hannunka daya. Sanya babban yatsan kusa da cikin mutumin, saman cibinsa.",
      "Rike dunkulallen hannunka da daya hannun. Tura shi da karfi zuwa sama a cikin ciki.",
      "Maimaita wannan sau 5. Idan abun bai fita ba, daki bayansa sau 5 sannan ka sake tura cikinsa sau 5."
    ],
    dos_en: [
      "Perform standard Heimlich maneuver.",
      "Give 5 back blows then 5 abdominal thrusts.",
      "Encourage coughing if they can speak."
    ],
    dos_ha: [
      "Yi Heimlich maneuver idan an sani.",
      "Daki baya sau 5 sannan ciki sau 5.",
      "Karfafa shi ya yi tari idan yana iya hakan."
    ],
    donts_en: [
      "Do NOT perform Heimlich on infants under 1 year old.",
      "Do NOT do blind finger sweeps.",
      "Do NOT panic; act swiftly and calmly."
    ],
    donts_ha: [
      "KADA KA yi amfani da Heimlich ga jariri kasa da shekara daya.",
      "KADA KA sanya yatsa a makogwaro idan baka ganin abun.",
      "KADA KA tsorata; ka kasance mai nutsuwa."
    ],
    emergency_numbers: ["112", "0803 123 4567"],
    related_articles: [],
    is_featured: false,
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 1,
    brand_name: "Coartem / Lonart",
    generic_name: "Artemether + Lumefantrine",
    category: "Antimalarials",
    status: "published",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
    purpose_en: "Treating uncomplicated Plasmodium falciparum malaria infections.",
    purpose_ha: "Magance zazzabin cizon sauro na falciparum mai sauki.",
    common_uses_en: "Used as the first-line healthcare treatment for confirmed malaria cases. Destroys the malaria parasites inside the red blood cells.",
    common_uses_ha: "Ana amfani da shi azaman magani na farko idan an tabbatar da zazzabin cizon sauro ta hynar gwaji.",
    side_effects_en: ["Headache", "Dizziness", "Loss of appetite", "Muscle pain", "Fatigue", "Mild nausea"],
    side_effects_ha: ["Ciwon kai", "Jiri", "Rashin cin abinci", "Ciwon tsoka", "Gajiya", "Tashin zuciya"],
    warnings_en: "Do not use for severe, life-threatening malaria infections (which require IV medicines at a hospital). Speak to a healthcare provider if you are in the first trimester of pregnancy.",
    warnings_ha: "Kada a yi amfani da shi idan zazzabin ya yi tsanani sosai (ana bukata allurar asibiti). Tuntubi likita idan kina cikin watanni uku na farko na ciki.",
    storage_en: "Store below 30°C in a dry place. Keep out of reach of children.",
    storage_ha: "Ajiye a wuri busasshe kasa da 30°C. Kula da nesa da yara.",
    dosage_en: ["Adults (above 35kg): 4 tablets twice daily for 3 days.", "Take with fatty meals or milk for best stomach absorption."],
    dosage_ha: ["Manyan Mutane (fiye da 35kg): kwaya 4 sau biyu a kullum na tsawon kwana 3.", "A sha tare da abinci mai mai ko madara don maganin ya yi aiki sosai."],
    contraindications_en: ["Severe heart rhythm disorders", "Severe liver or kidney impairment"],
    contraindications_ha: ["Murnar bugun zuciya mai tsanani", "Murnar hanta ko koda mai tsanani"],
    interactions_en: ["Do not combine with other QT-prolonging medicines.", "Avoid grapefruit juice during treatment."],
    interactions_ha: ["Kada a sha tare da magungunan da ke tsawaita tazarar QT.", "Kada a sha ruwan citrus ko grapefruit lokacin jiyya."],
    verified_by: "FMC Gusau Pharmacy Board & NAFDAC Nigeria",
    faqs: [
      {
        question_en: "Should I take Coartem on an empty stomach?",
        question_ha: "Shin zan iya shan Coartem kafin cin abinci?",
        answer_en: "No. Coartem should always be taken with fatty food, rich meals, or milk to significantly enhance stomach absorption of its active ingredients.",
        answer_ha: "A'a, ya kamata a sha Coartem bayan an ci abinci mai kitse ko madara don maganin ya shiga jiki da kyau."
      }
    ],
    related_articles: [1],
    related_first_aid: [2],
    educational_videos: ["https://www.youtube.com/watch?v=ml6cT4AZdqI"],
    downloadable_pdfs: ["https://example.com/act_malaria_handout.pdf"],
    is_featured: true,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    brand_name: "Panadol / Emzor Paracetamol",
    generic_name: "Paracetamol (Acetaminophen)",
    category: "Pain Relief",
    status: "published",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
    purpose_en: "Relieving mild-to-moderate physical pain (headache, toothache, muscle aches) and reducing high fever.",
    purpose_ha: "Rage zafin jiki ko ciwon jiki, da kuma saukar da zazzabi.",
    common_uses_en: "Widely used for fever reduction, common cold symptoms, minor body aches, and headaches.",
    common_uses_ha: "Saukaka ciwon kai, ciwon hakori, sanyi, da rage zazzabi.",
    side_effects_en: ["Mild skin rash", "Extremely rare liver reaction when under therapeutic dosage"],
    side_effects_ha: ["Kurji kadan a fata", "Kadan samun matsalar hanta lokacin da aka sha kashi daidai"],
    warnings_en: "CRITICAL: Never exceed the maximum dose of 4g (4000mg) per 24-hour period. Overdosing causes permanent, fatal liver damage. Do not combine with any other medication containing acetaminophen.",
    warnings_ha: "Kada ka taba shan fiye da kashi 4g (4000mg) kowace rana, domin yawan kashi yana lalata hanta. Kada ka hada shi da wani maganin da ke dauke da paracetamol.",
    storage_en: "Store below 30°C in a dry place. Keep out of children's reach.",
    storage_ha: "Ajiye a wuri mai sanyi da bushewa. Kula da nesa da yara.",
    dosage_en: ["Adults: 1 to 2 tablets (500mg-1000mg) every 4 to 6 hours as needed.", "Do not exceed 8 tablets in 24 hours."],
    dosage_ha: ["Manyan Mutane: Kwaya 1 zuwa 2 duk bayan sa'o'i 4 zuwa 6 idan ana bukata.", "Kada a sha fiye da kwaya 8 a cikin sa'o'i 24."],
    contraindications_en: ["Severe liver disease or active failure.", "Hypersensitivity to acetaminophen."],
    contraindications_ha: ["Ciwon hanta mai tsanani.", "Rashin lafiya ga sinadarin acetaminophen."],
    interactions_en: ["Do not combine with other paracetamol/acetaminophen products.", "Caution with chronic alcohol use."],
    interactions_ha: ["Kada a hada shi da wasu magungunan paracetamol.", "Tsammanin kulawa ga masu yawan shan giya."],
    verified_by: "Yeriman Bakura Hospital Pharmacy Unit",
    faqs: [
      {
        question_en: "What is the standard adult dose?",
        question_ha: "Menene daidaitaccen kashi ga babba?",
        answer_en: "The standard dose is 1 to 2 tablets (500mg - 1000mg) every 4 to 6 hours as needed. Never exceed 8 tablets (4000mg) in a single day.",
        answer_ha: "Daidaitaccen kashi shine kwaya 1 zuwa 2 (500mg - 1000mg) duk bayan sa'o'i 4 zuwa 6 idan ana bukata. Kada ya wuce kwaya 8 kowace rana."
      }
    ],
    related_articles: [6],
    related_first_aid: [1],
    educational_videos: [],
    downloadable_pdfs: ["https://example.com/paracetamol_usage.pdf"],
    is_featured: true,
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// In-Memory database representing Supabase state when credentials are unconfigured
class LocalSupabaseSimulation {
  private articles: Article[] = [];
  private hospitals: Hospital[] = [];
  private feedback: UserFeedback[] = [];
  private resources: HealthResource[] = [];
  private media: MediaItem[] = [];
  private campaigns: Campaign[] = [];
  private firstAid: FirstAidGuide[] = [];
  private medicines: Medicine[] = [];
  private currentUser: { email: string; role: 'super_admin' | 'editor' } | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const cachedArticles = localStorage.getItem('hlz_articles');
    const cachedHospitals = localStorage.getItem('hlz_hospitals');
    const cachedFeedback = localStorage.getItem('hlz_feedback');
    const cachedResources = localStorage.getItem('hlz_resources');
    const cachedMedia = localStorage.getItem('hlz_media');
    const cachedCampaigns = localStorage.getItem('hlz_campaigns');
    const cachedFirstAid = localStorage.getItem('hlz_first_aid_guides');
    const cachedMedicines = localStorage.getItem('hlz_medicines');

    const mapArticleDefaults = (art: any) => ({
      ...art,
      helpful_votes: art.helpful_votes !== undefined ? art.helpful_votes : (15 + (Number(art.id) * 7) % 30),
      unhelpful_votes: art.unhelpful_votes !== undefined ? art.unhelpful_votes : ((Number(art.id) * 3) % 6),
      comments: art.comments || []
    });

    if (cachedArticles) {
      try {
        const parsed = JSON.parse(cachedArticles);
        const placeholders = ['admin', 'auto admin', 'system', 'zitner', 'zitda health advisory panel', 'advisory panel'];
        this.articles = parsed.map((art: any) => {
          const mapped = mapArticleDefaults(art);
          return {
            ...mapped,
            author: (!mapped.author || placeholders.some(pl => mapped.author.toLowerCase().includes(pl))) ? 'Zainab Muhammad' : mapped.author
          };
        });
        
        this.saveArticles();
      } catch (e) {
        this.articles = INITIAL_ARTICLES.map(mapArticleDefaults);
        this.saveArticles();
      }
    } else {
      this.articles = INITIAL_ARTICLES.map(mapArticleDefaults);
      this.saveArticles();
    }

    if (cachedHospitals) this.hospitals = JSON.parse(cachedHospitals);
    else {
      this.hospitals = [...INITIAL_HOSPITALS];
      this.saveHospitals();
    }

    if (cachedFeedback) this.feedback = JSON.parse(cachedFeedback);
    else {
      this.feedback = [...INITIAL_FEEDBACK];
      this.saveFeedback();
    }

    if (cachedResources) {
      this.resources = JSON.parse(cachedResources);
    } else {
      this.resources = [...INITIAL_RESOURCES];
      this.saveResources();
    }

    if (cachedMedia) {
      this.media = JSON.parse(cachedMedia);
    } else {
      this.media = [...INITIAL_MEDIA];
      this.saveMedia();
    }

    if (cachedCampaigns) {
      this.campaigns = JSON.parse(cachedCampaigns);
      // Ensure initial campaigns are present
      INITIAL_CAMPAIGNS.forEach(ic => {
        if (!this.campaigns.some(c => c.id === ic.id)) {
          this.campaigns.push(ic);
        }
      });
      this.saveCampaigns();
    } else {
      this.campaigns = [...INITIAL_CAMPAIGNS];
      this.saveCampaigns();
    }

    if (cachedFirstAid) {
      this.firstAid = JSON.parse(cachedFirstAid);
      // Ensure initial first aid guides are present
      INITIAL_FIRST_AID.forEach(ia => {
        if (!this.firstAid.some(a => a.id === ia.id)) {
          this.firstAid.push(ia);
        }
      });
      this.saveFirstAid();
    } else {
      this.firstAid = [...INITIAL_FIRST_AID];
      this.saveFirstAid();
    }

    if (cachedMedicines) {
      this.medicines = JSON.parse(cachedMedicines);
      // Ensure initial medicines are present
      INITIAL_MEDICINES.forEach(im => {
        if (!this.medicines.some(m => m.id === im.id)) {
          this.medicines.push(im);
        }
      });
      this.saveMedicines();
    } else {
      this.medicines = [...INITIAL_MEDICINES];
      this.saveMedicines();
    }
  }

  private saveArticles() {
    localStorage.setItem('hlz_articles', JSON.stringify(this.articles));
  }

  private saveHospitals() {
    localStorage.setItem('hlz_hospitals', JSON.stringify(this.hospitals));
  }

  private saveFeedback() {
    localStorage.setItem('hlz_feedback', JSON.stringify(this.feedback));
  }

  private saveResources() {
    localStorage.setItem('hlz_resources', JSON.stringify(this.resources));
  }

  private saveMedia() {
    localStorage.setItem('hlz_media', JSON.stringify(this.media));
  }

  private saveCampaigns() {
    localStorage.setItem('hlz_campaigns', JSON.stringify(this.campaigns));
  }

  private saveFirstAid() {
    localStorage.setItem('hlz_first_aid_guides', JSON.stringify(this.firstAid));
  }

  private saveMedicines() {
    localStorage.setItem('hlz_medicines', JSON.stringify(this.medicines));
  }

  // Auth Integration (Server-Verified)
  public async login(email: string, pin: string) {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, pin })
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        return { data: null, error: { message: data.error || 'Invalid email or PIN.' } };
      }
      this.currentUser = data.user;
      return { data: { user: this.currentUser }, error: null };
    } catch {
      return { data: null, error: { message: 'Unable to reach authentication server.' } };
    }
  }

  public async verifyResetEmail(email: string) {
    try {
      const res = await fetch('/api/auth/verify-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid email address or request. Please try again.' };
      }
      return { success: Boolean(data.success) };
    } catch {
      return { success: false, error: 'Unable to reach authentication server.' };
    }
  }

  public async updatePin(email: string, newPin: string) {
    try {
      const res = await fetch('/api/auth/update-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPin })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid request. Please try again.' };
      }
      return { success: Boolean(data.success) };
    } catch {
      return { success: false, error: 'Unable to reach authentication server.' };
    }
  }

  public async logout() {
    this.currentUser = null;
    return { error: null };
  }

  public getCurrentUser() {
    return this.currentUser;
  }

  // Articles CRUD Simulation
  public getArticles() {
    return [...this.articles].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public addArticle(article: Omit<Article, 'id' | 'created_at' | 'author_id'>) {
    const newId = this.articles.length > 0 ? Math.max(...this.articles.map(a => a.id)) + 1 : 1;
    const newArticle: Article = {
      ...article,
      id: newId,
      author: article.author || 'Zainab Muhammad',
      author_id: this.currentUser?.role === 'super_admin' ? 'admin-uuid-1' : 'admin-uuid-2',
      created_at: new Date().toISOString()
    };
    this.articles.push(newArticle);
    this.saveArticles();
    return newArticle;
  }

  public updateArticle(id: number, updated: Partial<Article>) {
    this.articles = this.articles.map(a => Number(a.id) === Number(id) ? { ...a, ...updated } : a);
    this.saveArticles();
    return this.articles.find(a => Number(a.id) === Number(id));
  }

  public deleteArticle(id: number) {
    this.articles = this.articles.filter(a => Number(a.id) !== Number(id));
    this.saveArticles();
  }

  // Hospitals CRUD Simulation
  public getHospitals() {
    return [...this.hospitals];
  }

  public addHospital(hospital: Omit<Hospital, 'id'>) {
    const newId = this.hospitals.length > 0 ? Math.max(...this.hospitals.map(h => h.id)) + 1 : 1;
    const newHospital: Hospital = { ...hospital, id: newId };
    this.hospitals.push(newHospital);
    this.saveHospitals();
    return newHospital;
  }

  public updateHospital(id: number, updated: Partial<Hospital>) {
    this.hospitals = this.hospitals.map(h => Number(h.id) === Number(id) ? { ...h, ...updated } : h);
    this.saveHospitals();
    return this.hospitals.find(h => Number(h.id) === Number(id));
  }

  public deleteHospital(id: number) {
    this.hospitals = this.hospitals.filter(h => Number(h.id) !== Number(id));
    this.saveHospitals();
  }

  // Feedback CRUD Simulation
  public getFeedback() {
    return [...this.feedback].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public addFeedback(fb: Omit<UserFeedback, 'id' | 'is_resolved' | 'created_at'>) {
    const newId = this.feedback.length > 0 ? Math.max(...this.feedback.map(f => f.id)) + 1 : 1;
    const newFb: UserFeedback = {
      ...fb,
      id: newId,
      is_resolved: false,
      created_at: new Date().toISOString()
    };
    this.feedback.push(newFb);
    this.saveFeedback();
    return newFb;
  }

  public toggleFeedbackResolved(id: number) {
    this.feedback = this.feedback.map(f => Number(f.id) === Number(id) ? { ...f, is_resolved: !f.is_resolved } : f);
    this.saveFeedback();
    return this.feedback.find(f => Number(f.id) === Number(id));
  }

  // Health Resources CRUD Simulation
  public getResources() {
    return [...this.resources];
  }

  public addResource(resource: Omit<HealthResource, 'id' | 'created_at'>) {
    const newId = this.resources.length > 0 ? Math.max(...this.resources.map(r => r.id)) + 1 : 1;
    const newResource: HealthResource = {
      ...resource,
      id: newId,
      created_at: new Date().toISOString()
    };
    this.resources.push(newResource);
    this.saveResources();
    return newResource;
  }

  public updateResource(id: number, updated: Partial<HealthResource>) {
    this.resources = this.resources.map(r => Number(r.id) === Number(id) ? { ...r, ...updated } : r);
    this.saveResources();
    return this.resources.find(r => Number(r.id) === Number(id));
  }

  public deleteResource(id: number) {
    this.resources = this.resources.filter(r => Number(r.id) !== Number(id));
    this.saveResources();
  }

  // Media Library CRUD Simulation
  public getMedia() {
    return [...this.media];
  }

  public addMedia(mediaItem: Omit<MediaItem, 'created_at'>) {
    const newItem: MediaItem = {
      ...mediaItem,
      folder: mediaItem.folder || 'Other Files',
      uploaded_by: mediaItem.uploaded_by || 'Zainab Muhammad',
      created_at: new Date().toISOString()
    };
    this.media.push(newItem);
    this.saveMedia();
    return newItem;
  }

  public renameMedia(id: string, newName: string) {
    this.media = this.media.map(m => m.id === id ? { ...m, name: newName } : m);
    this.saveMedia();
    return this.media.find(m => m.id === id);
  }

  public replaceMedia(id: string, url: string, size: number, type: string) {
    this.media = this.media.map(m => m.id === id ? { ...m, url, size, type, created_at: new Date().toISOString() } : m);
    this.saveMedia();
    return this.media.find(m => m.id === id);
  }

  public deleteMedia(id: string) {
    this.media = this.media.filter(m => m.id !== id);
    this.saveMedia();
  }

  // Module 3: Campaigns CRUD Simulation
  public getCampaigns() {
    return [...this.campaigns].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public addCampaign(campaign: Omit<Campaign, 'id' | 'created_at'>) {
    const newId = this.campaigns.length > 0 ? Math.max(...this.campaigns.map(c => c.id)) + 1 : 1;
    const newCampaign: Campaign = {
      ...campaign,
      id: newId,
      created_at: new Date().toISOString()
    };
    this.campaigns.push(newCampaign);
    this.saveCampaigns();
    return newCampaign;
  }

  public updateCampaign(id: number, updated: Partial<Campaign>) {
    this.campaigns = this.campaigns.map(c => Number(c.id) === Number(id) ? { ...c, ...updated } : c);
    this.saveCampaigns();
    return this.campaigns.find(c => Number(c.id) === Number(id));
  }

  public deleteCampaign(id: number) {
    this.campaigns = this.campaigns.filter(c => Number(c.id) !== Number(id));
    this.saveCampaigns();
  }

  // Module 4: First Aid CRUD Simulation
  public getFirstAid() {
    return [...this.firstAid].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public getFirstAidGuides() {
    return this.getFirstAid();
  }

  public addFirstAid(guide: Omit<FirstAidGuide, 'id' | 'created_at'>) {
    const newId = this.firstAid.length > 0 ? Math.max(...this.firstAid.map(g => g.id)) + 1 : 1;
    const newGuide: FirstAidGuide = {
      ...guide,
      id: newId,
      created_at: new Date().toISOString()
    };
    this.firstAid.push(newGuide);
    this.saveFirstAid();
    return newGuide;
  }

  public addFirstAidGuide(guide: Omit<FirstAidGuide, 'id' | 'created_at'>) {
    return this.addFirstAid(guide);
  }

  public updateFirstAid(id: number, updated: Partial<FirstAidGuide>) {
    this.firstAid = this.firstAid.map(g => Number(g.id) === Number(id) ? { ...g, ...updated } : g);
    this.saveFirstAid();
    return this.firstAid.find(g => Number(g.id) === Number(id));
  }

  public updateFirstAidGuide(id: number, updated: Partial<FirstAidGuide>) {
    return this.updateFirstAid(id, updated);
  }

  public deleteFirstAid(id: number) {
    this.firstAid = this.firstAid.filter(g => Number(g.id) !== Number(id));
    this.saveFirstAid();
  }

  public deleteFirstAidGuide(id: number) {
    this.deleteFirstAid(id);
  }

  // Module 5: Medicines CRUD Simulation
  public getMedicines() {
    return [...this.medicines].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public addMedicine(medicine: Omit<Medicine, 'id' | 'created_at'>) {
    const newId = this.medicines.length > 0 ? Math.max(...this.medicines.map(m => m.id)) + 1 : 1;
    const newMedicine: Medicine = {
      ...medicine,
      id: newId,
      created_at: new Date().toISOString()
    };
    this.medicines.push(newMedicine);
    this.saveMedicines();
    return newMedicine;
  }

  public updateMedicine(id: number, updated: Partial<Medicine>) {
    this.medicines = this.medicines.map(m => Number(m.id) === Number(id) ? { ...m, ...updated } : m);
    this.saveMedicines();
    return this.medicines.find(m => Number(m.id) === Number(id));
  }

  public deleteMedicine(id: number) {
    this.medicines = this.medicines.filter(m => Number(m.id) !== Number(id));
    this.saveMedicines();
  }
}

// Instantiate simulation client
export const localDB = new LocalSupabaseSimulation();

// Export the primary production Supabase client (only initialized if variables exist, avoiding crashing on load)
export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ============================================================================
// Slice 1: TUNANI (BrainPlay & Wellness) Types & Supabase Integration
// ============================================================================

export type BrainChallengeCategory = 'riddles' | 'pattern' | 'memory' | 'word';

export interface BrainChallenge {
  id: string | number;
  category: BrainChallengeCategory;
  title_en?: string;
  title_ha?: string;
  question_en: string;
  question_ha: string;
  options_en: string[];
  options_ha: string[];
  correct_index: number;
  explanation_en: string;
  explanation_ha: string;
  points: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface BrainKnowledgeCard {
  id: string | number;
  title_en: string;
  title_ha: string;
  summary_en: string;
  summary_ha: string;
  tip_en?: string;
  tip_ha?: string;
  category?: string;
  is_daily_tip?: boolean;
}

export interface UserBrainProgress {
  player_token: string;
  points: number;
  streak: number;
  completed_challenge_ids: string[];
  updated_at: string;
}

export const FALLBACK_BRAIN_CHALLENGES: BrainChallenge[] = [
  {
    id: 'fallback-riddle-1',
    category: 'riddles',
    title_en: 'Hausa Heritage Riddle',
    title_ha: 'Kacici-kacici na Al\'ada',
    question_en: 'I have no legs, yet I travel across Zamfara farms; I have no mouth, yet I quench every thirst. What am I?',
    question_ha: 'Ba ni da kafa, amma ina yawo a gonakin Zamfara; ba ni da baki, amma ina kashe kishirwa. Mece ce ni?',
    options_en: ['Clean Water', 'Harmattan Wind', 'Millet Seed', 'Sunlight'],
    options_ha: ['Ruwa Mai Tsafta', 'Iskar Hunturu', 'Kwayar Gero', 'Hasken Rana'],
    correct_index: 0,
    explanation_en: 'Clean water nourishes crops, hydrates the body, and protects the brain—even mild dehydration can reduce focus and alertness.',
    explanation_ha: 'Ruwa mai tsafta yana raya amfanin gona, yana kara kuzarin jiki, kuma yana kare kwakwalwa—rashin ruwa kadan ma yana rage maida hankali.',
    points: 15,
    difficulty: 'easy'
  },
  {
    id: 'fallback-pattern-1',
    category: 'pattern',
    title_en: 'Number & Wellness Sequence',
    title_ha: 'Tsarin Lissafi da Jeri',
    question_en: 'Complete the sequence: 3, 6, 12, 24, ___',
    question_ha: 'Cika wannan jerin lambobin: 3, 6, 12, 24, ___',
    options_en: ['36', '48', '30', '42'],
    options_ha: ['36', '48', '30', '42'],
    correct_index: 1,
    explanation_en: 'Each number doubles the previous one (3 × 2 = 6, 6 × 2 = 12, 12 × 2 = 24, 24 × 2 = 48). Pattern recognition exercises executive brain function.',
    explanation_ha: 'Kowace lamba tana ninka ta baya sau biyu (24 × 2 = 48). Gano tsarin jeri yana motsa aikin kwakwalwa.',
    points: 15,
    difficulty: 'easy'
  },
  {
    id: 'fallback-memory-1',
    category: 'memory',
    title_en: 'Healthy Recall Check',
    title_ha: 'Gwajin Tuna Bayanai',
    question_en: 'Remember these 4 nutrient-rich Zamfara foods: Zogale (Moringa), Wake (Beans), Gero (Millet), Gyada (Groundnut). Which one is especially famous for high plant iron and vitamins?',
    question_ha: 'Ka tuna da wadannan abinci 4 masu gina jiki a Zamfara: Zogale, Wake, Gero, Gyada. Wanne ne ya fi shahara wajen samar da sinadarin iron da bitamin?',
    options_en: ['Gero (Millet)', 'Zogale (Moringa)', 'Gyada (Groundnut)', 'Salt'],
    options_ha: ['Gero', 'Zogale', 'Gyada', 'Gishiri'],
    correct_index: 1,
    explanation_en: 'Zogale (Moringa oleifera) is rich in iron, vitamin A, and antioxidants that support healthy blood flow and cognitive energy.',
    explanation_ha: 'Zogale yana dauke da sinadarin iron da bitamin A masu yawa da ke tallafawa gudanar jini da karfin kwakwalwa.',
    points: 20,
    difficulty: 'medium'
  },
  {
    id: 'fallback-word-1',
    category: 'word',
    title_en: 'Bilingual Word Match',
    title_ha: 'Daidaita Kalmomi',
    question_en: 'Which English word matches the Hausa cognitive wellness term "TUNANI"?',
    question_ha: 'Wace kalma ce a Turanci ta fi dacewa da ma\'anar kalmar "TUNANI"?',
    options_en: ['Thinking & Reflection', 'Running Fast', 'Heavy Sleeping', 'Loud Music'],
    options_ha: ['Tunani da Hankali', 'Gudu da Sauri', 'Barci Mai Nauyi', 'Kida Mai Karfi'],
    correct_index: 0,
    explanation_en: '"Tunani" means thought, reflection, and mindful reasoning—the core of lifelong cognitive wellness.',
    explanation_ha: '"Tunani" yana nufin zurfin nazari da hankali—wanda shi ne ginshikin lafiyar kwakwalwa.',
    points: 10,
    difficulty: 'easy'
  }
];

export const FALLBACK_BRAIN_KNOWLEDGE_CARDS: BrainKnowledgeCard[] = [
  {
    id: 'card-1',
    title_en: 'Daily Hydration & Focus',
    title_ha: 'Shan Ruwa da Maida Hankali',
    summary_en: 'Your brain is roughly 75% water. Drinking clean water steadily across the day helps maintain memory, mood balance, and clear thinking, especially during hot afternoons in Zamfara.',
    summary_ha: 'Kashi 75% na kwakwalwa ruwa ne. Shan ruwa mai tsafta akai-akai yana taimakawa wajen rike bayani, kwanciyar hankali, da kaifin tunani musamman lokacin zafi.',
    tip_en: 'Daily Tip: Keep a covered cup of clean water nearby while reading or working.',
    tip_ha: 'Shawarar Yau: Ajiye kofin ruwa mai tsafta a kusa yayin karatu ko aiki.',
    category: 'Hydration',
    is_daily_tip: true
  },
  {
    id: 'card-2',
    title_en: 'Restful Sleep Repairs Memory',
    title_ha: 'Isasshen Barci Yana Gyara Kwakwalwa',
    summary_en: 'During deep sleep, the brain organizes memories learned during the day and clears metabolic waste. Adults generally benefit from 7–8 hours of regular sleep.',
    summary_ha: 'A lokacin barci mai zurfi, kwakwalwa tana tsara abubuwan da aka koya da rana kuma tana hutawa. Manyan mutane suna bukatar barcin sa\'o\'i 7–8.',
    tip_en: 'Daily Tip: Dim bright screens 30 minutes before bedtime for deeper rest.',
    tip_ha: 'Shawarar Yau: Rage hasken waya mintuna 30 kafin kwanciya barci.',
    category: 'Sleep Hygiene',
    is_daily_tip: false
  },
  {
    id: 'card-3',
    title_en: 'Brain-Nourishing Local Foods',
    title_ha: 'Abincin Gida Mai Gina Kwakwalwa',
    summary_en: 'Local Northern staples like groundnuts (Gyada), beans (Wake), fish, millet (Gero), and Moringa (Zogale) supply B-vitamins, healthy fats, and iron essential for nerve signaling.',
    summary_ha: 'Abincin gida kamar gyada, wake, kifi, gero, da zogale suna samar da bitamin B da sinadarin iron masu karfafa jijiyoyin kwakwalwa.',
    tip_en: 'Daily Tip: Pair roasted groundnuts or steamed Zogale with your afternoon meal.',
    tip_ha: 'Shawarar Yau: Kara gyada ko zogale a cikin abincin rana.',
    category: 'Nutrition',
    is_daily_tip: true
  }
];

function normalizeChallengeCategory(raw: unknown): BrainChallengeCategory {
  const val = String(raw || '').toLowerCase();
  if (val.includes('riddle') || val.includes('kacici')) return 'riddles';
  if (val.includes('pattern')) return 'pattern';
  if (val.includes('memory')) return 'memory';
  if (val.includes('word')) return 'word';
  return 'riddles';
}

function parseStringArray(value: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map((item) => String(item));
    } catch {
      return value.split('|').map((s) => s.trim()).filter(Boolean);
    }
  }
  return fallback;
}

export async function fetchBrainChallenges(): Promise<{ challenges: BrainChallenge[]; fromFallback: boolean }> {
  if (!supabase) {
    return { challenges: FALLBACK_BRAIN_CHALLENGES, fromFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('brain_challenges')
      .select('*')
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) {
      return { challenges: FALLBACK_BRAIN_CHALLENGES, fromFallback: true };
    }

    const mapped: BrainChallenge[] = data.map((row: any, idx: number) => {
      const optionsEn = parseStringArray(row.options_en ?? row.options, ['Option A', 'Option B']);
      const optionsHa = parseStringArray(row.options_ha ?? row.options_en ?? row.options, optionsEn);
      const rawCorrect = row.correct_index ?? row.answer_index ?? 0;
      const correctIdx = typeof rawCorrect === 'number'
        ? rawCorrect
        : Math.max(0, optionsEn.findIndex((opt) => opt.toLowerCase() === String(rawCorrect).toLowerCase()));

      return {
        id: row.id ?? `challenge-${idx}`,
        category: normalizeChallengeCategory(row.category),
        title_en: row.title_en || row.title || undefined,
        title_ha: row.title_ha || row.title_en || row.title || undefined,
        question_en: row.question_en || row.prompt_en || row.question || '',
        question_ha: row.question_ha || row.prompt_ha || row.question_en || row.question || '',
        options_en: optionsEn,
        options_ha: optionsHa,
        correct_index: correctIdx >= 0 && correctIdx < optionsEn.length ? correctIdx : 0,
        explanation_en: row.explanation_en || row.explanation || 'Great mental exercise! Keep practicing daily.',
        explanation_ha: row.explanation_ha || row.explanation_en || 'Madalla! Ci gaba da motsa kwakwalwa kullum.',
        points: Number(row.points) > 0 ? Number(row.points) : 15,
        difficulty: row.difficulty || 'easy'
      };
    });

    return { challenges: mapped, fromFallback: false };
  } catch {
    return { challenges: FALLBACK_BRAIN_CHALLENGES, fromFallback: true };
  }
}

export async function fetchBrainKnowledgeCards(): Promise<{ cards: BrainKnowledgeCard[]; fromFallback: boolean }> {
  if (!supabase) {
    return { cards: FALLBACK_BRAIN_KNOWLEDGE_CARDS, fromFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('brain_knowledge_cards')
      .select('*')
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) {
      return { cards: FALLBACK_BRAIN_KNOWLEDGE_CARDS, fromFallback: true };
    }

    const mapped: BrainKnowledgeCard[] = data.map((row: any, idx: number) => ({
      id: row.id ?? `card-${idx}`,
      title_en: row.title_en || row.title || 'Brain Wellness Tip',
      title_ha: row.title_ha || row.title_en || row.title || 'Shawarar Lafiyar Kwakwalwa',
      summary_en: row.summary_en || row.content_en || row.description_en || row.summary || '',
      summary_ha: row.summary_ha || row.content_ha || row.description_ha || row.summary_en || '',
      tip_en: row.tip_en || row.daily_tip_en || undefined,
      tip_ha: row.tip_ha || row.daily_tip_ha || row.tip_en || undefined,
      category: row.category || 'Brain Health',
      is_daily_tip: Boolean(row.is_daily_tip)
    }));

    return { cards: mapped, fromFallback: false };
  } catch {
    return { cards: FALLBACK_BRAIN_KNOWLEDGE_CARDS, fromFallback: true };
  }
}

export async function upsertUserBrainProgress(progress: UserBrainProgress): Promise<boolean> {
  if (!supabase) {
    return false;
  }

  try {
    const { error } = await supabase
      .from('user_brain_progress')
      .upsert(
        {
          player_token: progress.player_token,
          points: progress.points,
          streak: progress.streak,
          completed_challenge_ids: progress.completed_challenge_ids,
          updated_at: progress.updated_at
        },
        { onConflict: 'player_token' }
      );

    return !error;
  } catch {
    return false;
  }
}

// ============================================================================
// Slice 2: ZUMUNCI (Connected Lives) Types & Supabase Integration
// ============================================================================

export interface FamilyCircle {
  id: string;
  name: string;
  invite_code: string;
  created_by?: string;
  created_at: string;
}

export interface CircleMember {
  id: string;
  circle_id: string;
  member_name: string;
  joined_at: string;
}

export type CheckinMood = 'Feeling Great' | 'Calm' | 'Tired' | 'Need Support';

export interface DailyCheckin {
  id: string;
  circle_id: string;
  member_name: string;
  mood: CheckinMood | string;
  note?: string;
  created_at: string;
}

export interface FamilyReminder {
  id: string;
  circle_id: string;
  title: string;
  category?: 'medication' | 'check-in' | 'care' | string;
  due_time?: string;
  created_by?: string;
  is_done: boolean;
  created_at: string;
}

export interface HausaStory {
  id: string | number;
  title_en: string;
  title_ha: string;
  story_en: string;
  story_ha: string;
  prompt_en: string;
  prompt_ha: string;
  category?: string;
}

export const FALLBACK_HAUSA_STORIES: HausaStory[] = [
  {
    id: 'story-1',
    title_en: 'The Evening Courtyard & The Baobab Tree',
    title_ha: 'Hira a Karkashin Bishiyar Kuka',
    story_en: 'In a quiet compound in Gusau, Grandmother Hajiya Maryam gathered her grandchildren every evening after Maghrib. Instead of rushing to screens, they shared stories of patience (Hakuri), how neighbors cared for elders during harvest, and checked on each other\'s health before nightfall.',
    story_ha: 'A wani gida mai albarka a Gusau, Kaka Hajiya Maryam kan tara jikokinta kowane yamma bayan sallar Magariba. Maimakon kowa ya shagala da waya, suna yin hira kan hakuri, yadda makwabta ke kula da tsofaffi, da tambayar lafiyar juna kafin barci.',
    prompt_en: 'Family Prompt: Ask an elder in your home about a favorite childhood lesson they learned from their own parents.',
    prompt_ha: 'Tambayar Iyali: Ku tambayi dattijo a gida wani darasi da ya fi so daga iyayensa tun yana karami.',
    category: 'Oral Tradition'
  },
  {
    id: 'story-2',
    title_en: 'Two Bowls of Fura, One Strong Family',
    title_ha: 'Kofi Biyu na Fura, Zuri\'a Daya',
    story_en: 'When Malam Yusuf recovered from seasonal fever in Kaura Namoda, his children living in different towns stayed connected through daily check-ins, ensuring someone reminded him to take his morning water and blood pressure medication with breakfast.',
    story_ha: 'Lokacin da Malam Yusuf ya warke daga zazzabi a Kaura Namoda, \'ya\'yansa da ke garuruwa daban-daban sun ci gaba da tuntubar sa kullum don tabbatar da yana shan ruwa da maganin hawan jini bayan karin kumallo.',
    prompt_en: 'Family Prompt: Who in your family circle could use an encouraging phone call or warm visit this week?',
    prompt_ha: 'Tambayar Iyali: Wane ne a cikin danginku ke bukatar kiran gaisuwa ko ziyara ta musamman a wannan makon?',
    category: 'Care & Zumunci'
  },
  {
    id: 'story-3',
    title_en: 'The Wisdom of Early Morning Walks',
    title_ha: 'Hikimar Tafiyar Safiya',
    story_en: 'Every morning before the sun grows fierce, Baba Sani and his grandson walk gently along the compound lane, stretching their joints, breathing cool air, and naming five things they are grateful for.',
    story_ha: 'Kowace safiya kafin rana ta yi zafi, Baba Sani da jikansa suna yin tafiya a hankali don motsa gabobi, shakar iska mai kyau, tare da godiya ga ni\'imar lafiya.',
    prompt_en: 'Family Prompt: Can two members of your household commit to a gentle 15-minute morning or evening walk together?',
    prompt_ha: 'Tambayar Iyali: Shin mutane biyu a gidanku za su iya yin tafiyar motsa jiki ta minti 15 tare da safe ko da yamma?',
    category: 'Healthy Ageing'
  }
];

const DEMO_CIRCLES_KEY = 'hlz_zumunci_demo_circles';
const DEMO_MEMBERS_KEY = 'hlz_zumunci_demo_members';
const DEMO_CHECKINS_KEY = 'hlz_zumunci_demo_checkins';
const DEMO_REMINDERS_KEY = 'hlz_zumunci_demo_reminders';

function readDemoStore<T>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    localStorage.setItem(key, JSON.stringify(seed));
  } catch {
    // Ignore storage errors
  }
  return seed;
}

function writeDemoStore<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

const SEED_DEMO_CIRCLES: FamilyCircle[] = [
  {
    id: 'demo-circle-zam202',
    name: 'Gusau Family Circle',
    invite_code: 'ZAM202',
    created_by: 'Hajiya Amina',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_DEMO_MEMBERS: CircleMember[] = [
  {
    id: 'demo-mem-1',
    circle_id: 'demo-circle-zam202',
    member_name: 'Hajiya Amina',
    joined_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'demo-mem-2',
    circle_id: 'demo-circle-zam202',
    member_name: 'Malam Bello',
    joined_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_DEMO_CHECKINS: DailyCheckin[] = [
  {
    id: 'demo-chk-1',
    circle_id: 'demo-circle-zam202',
    member_name: 'Hajiya Amina',
    mood: 'Calm',
    note: 'Had a peaceful morning walk and drank clean water with breakfast.',
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'demo-chk-2',
    circle_id: 'demo-circle-zam202',
    member_name: 'Malam Bello',
    mood: 'Feeling Great',
    note: 'Blood pressure check at the clinic looked steady today!',
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_DEMO_REMINDERS: FamilyReminder[] = [
  {
    id: 'demo-rem-1',
    circle_id: 'demo-circle-zam202',
    title: 'Baba morning blood pressure medication & water',
    category: 'medication',
    due_time: '08:00 AM',
    created_by: 'Hajiya Amina',
    is_done: false,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'demo-rem-2',
    circle_id: 'demo-circle-zam202',
    title: 'Evening family call & courtyard story hour',
    category: 'check-in',
    due_time: '07:30 PM',
    created_by: 'Malam Bello',
    is_done: true,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function createFamilyCircle(
  circleName: string,
  memberName: string
): Promise<{ circle: FamilyCircle; members: CircleMember[]; fromFallback: boolean }> {
  const inviteCode = generateInviteCode();
  const cleanName = circleName.trim();
  const cleanMember = memberName.trim();

  if (supabase) {
    try {
      const { data: circleData, error: circleError } = await supabase
        .from('family_circles')
        .insert({
          name: cleanName,
          invite_code: inviteCode,
          created_by: cleanMember
        })
        .select('*')
        .single();

      if (!circleError && circleData) {
        const { data: memberData } = await supabase
          .from('circle_members')
          .insert({
            circle_id: circleData.id,
            member_name: cleanMember
          })
          .select('*');

        return {
          circle: {
            id: String(circleData.id),
            name: circleData.name,
            invite_code: circleData.invite_code,
            created_by: circleData.created_by,
            created_at: circleData.created_at || new Date().toISOString()
          },
          members: Array.isArray(memberData)
            ? memberData.map((m: any) => ({
                id: String(m.id),
                circle_id: String(m.circle_id),
                member_name: m.member_name,
                joined_at: m.joined_at || m.created_at || new Date().toISOString()
              }))
            : [{ id: `mem-${Date.now()}`, circle_id: String(circleData.id), member_name: cleanMember, joined_at: new Date().toISOString() }],
          fromFallback: false
        };
      }
    } catch {
      // Fall through to demo fallback
    }
  }

  const circles = readDemoStore<FamilyCircle>(DEMO_CIRCLES_KEY, SEED_DEMO_CIRCLES);
  const members = readDemoStore<CircleMember>(DEMO_MEMBERS_KEY, SEED_DEMO_MEMBERS);

  const newCircle: FamilyCircle = {
    id: `demo-circle-${Date.now().toString(36)}`,
    name: cleanName,
    invite_code: inviteCode,
    created_by: cleanMember,
    created_at: new Date().toISOString()
  };

  const newMember: CircleMember = {
    id: `demo-mem-${Date.now().toString(36)}`,
    circle_id: newCircle.id,
    member_name: cleanMember,
    joined_at: new Date().toISOString()
  };

  writeDemoStore(DEMO_CIRCLES_KEY, [newCircle, ...circles]);
  writeDemoStore(DEMO_MEMBERS_KEY, [...members, newMember]);

  return { circle: newCircle, members: [newMember], fromFallback: true };
}

export async function joinFamilyCircle(
  inviteCode: string,
  memberName: string
): Promise<{ circle: FamilyCircle | null; members: CircleMember[]; fromFallback: boolean; error?: string }> {
  const normalizedCode = inviteCode.trim().toUpperCase();
  const cleanMember = memberName.trim();

  if (supabase) {
    try {
      const { data: circleData, error: circleError } = await supabase
        .from('family_circles')
        .select('*')
        .ilike('invite_code', normalizedCode)
        .maybeSingle();

      if (!circleError && circleData) {
        const circleId = String(circleData.id);
        const { data: existingMembers } = await supabase
          .from('circle_members')
          .select('*')
          .eq('circle_id', circleId);

        const alreadyMember = (existingMembers || []).some(
          (m: any) => String(m.member_name).toLowerCase() === cleanMember.toLowerCase()
        );

        let allMembers = existingMembers || [];
        if (!alreadyMember) {
          const { data: insertedMember } = await supabase
            .from('circle_members')
            .insert({ circle_id: circleId, member_name: cleanMember })
            .select('*')
            .single();
          if (insertedMember) {
            allMembers = [...allMembers, insertedMember];
          }
        }

        return {
          circle: {
            id: circleId,
            name: circleData.name,
            invite_code: circleData.invite_code,
            created_by: circleData.created_by,
            created_at: circleData.created_at || new Date().toISOString()
          },
          members: allMembers.map((m: any) => ({
            id: String(m.id),
            circle_id: String(m.circle_id),
            member_name: m.member_name,
            joined_at: m.joined_at || m.created_at || new Date().toISOString()
          })),
          fromFallback: false
        };
      }
    } catch {
      // Fall through to demo store
    }
  }

  const circles = readDemoStore<FamilyCircle>(DEMO_CIRCLES_KEY, SEED_DEMO_CIRCLES);
  const members = readDemoStore<CircleMember>(DEMO_MEMBERS_KEY, SEED_DEMO_MEMBERS);

  const foundCircle = circles.find((c) => c.invite_code.toUpperCase() === normalizedCode);
  if (!foundCircle) {
    return {
      circle: null,
      members: [],
      fromFallback: true,
      error: 'Invite code not found. Try demo code ZAM202 or create a new circle.'
    };
  }

  const circleMembers = members.filter((m) => m.circle_id === foundCircle.id);
  const exists = circleMembers.some((m) => m.member_name.toLowerCase() === cleanMember.toLowerCase());

  let updatedMembers = circleMembers;
  if (!exists) {
    const joined: CircleMember = {
      id: `demo-mem-${Date.now().toString(36)}`,
      circle_id: foundCircle.id,
      member_name: cleanMember,
      joined_at: new Date().toISOString()
    };
    writeDemoStore(DEMO_MEMBERS_KEY, [...members, joined]);
    updatedMembers = [...circleMembers, joined];
  }

  return { circle: foundCircle, members: updatedMembers, fromFallback: true };
}

export async function fetchCircleDashboardData(circleId: string): Promise<{
  circle: FamilyCircle | null;
  members: CircleMember[];
  checkins: DailyCheckin[];
  reminders: FamilyReminder[];
  fromFallback: boolean;
}> {
  if (supabase && !circleId.startsWith('demo-circle-')) {
    try {
      const [circleRes, membersRes, checkinsRes, remindersRes] = await Promise.all([
        supabase.from('family_circles').select('*').eq('id', circleId).maybeSingle(),
        supabase.from('circle_members').select('*').eq('circle_id', circleId).order('joined_at', { ascending: true }),
        supabase.from('daily_checkins').select('*').eq('circle_id', circleId).order('created_at', { ascending: false }).limit(20),
        supabase.from('family_reminders').select('*').eq('circle_id', circleId).order('created_at', { ascending: false })
      ]);

      if (!circleRes.error && circleRes.data) {
        return {
          circle: {
            id: String(circleRes.data.id),
            name: circleRes.data.name,
            invite_code: circleRes.data.invite_code,
            created_by: circleRes.data.created_by,
            created_at: circleRes.data.created_at || new Date().toISOString()
          },
          members: (membersRes.data || []).map((m: any) => ({
            id: String(m.id),
            circle_id: String(m.circle_id),
            member_name: m.member_name,
            joined_at: m.joined_at || m.created_at || new Date().toISOString()
          })),
          checkins: (checkinsRes.data || []).map((c: any) => ({
            id: String(c.id),
            circle_id: String(c.circle_id),
            member_name: c.member_name,
            mood: c.mood,
            note: c.note || '',
            created_at: c.created_at || new Date().toISOString()
          })),
          reminders: (remindersRes.data || []).map((r: any) => ({
            id: String(r.id),
            circle_id: String(r.circle_id),
            title: r.title,
            category: r.category || 'care',
            due_time: r.due_time || '',
            created_by: r.created_by || '',
            is_done: Boolean(r.is_done),
            created_at: r.created_at || new Date().toISOString()
          })),
          fromFallback: false
        };
      }
    } catch {
      // Fall through to demo store
    }
  }

  const circles = readDemoStore<FamilyCircle>(DEMO_CIRCLES_KEY, SEED_DEMO_CIRCLES);
  const members = readDemoStore<CircleMember>(DEMO_MEMBERS_KEY, SEED_DEMO_MEMBERS);
  const checkins = readDemoStore<DailyCheckin>(DEMO_CHECKINS_KEY, SEED_DEMO_CHECKINS);
  const reminders = readDemoStore<FamilyReminder>(DEMO_REMINDERS_KEY, SEED_DEMO_REMINDERS);

  return {
    circle: circles.find((c) => c.id === circleId) || null,
    members: members.filter((m) => m.circle_id === circleId),
    checkins: checkins
      .filter((c) => c.circle_id === circleId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    reminders: reminders
      .filter((r) => r.circle_id === circleId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    fromFallback: true
  };
}

export async function postDailyCheckin(
  circleId: string,
  memberName: string,
  mood: CheckinMood,
  note?: string
): Promise<DailyCheckin> {
  const cleanNote = (note || '').trim();

  if (supabase && !circleId.startsWith('demo-circle-')) {
    try {
      const { data, error } = await supabase
        .from('daily_checkins')
        .insert({
          circle_id: circleId,
          member_name: memberName,
          mood,
          note: cleanNote
        })
        .select('*')
        .single();

      if (!error && data) {
        return {
          id: String(data.id),
          circle_id: String(data.circle_id),
          member_name: data.member_name,
          mood: data.mood,
          note: data.note || '',
          created_at: data.created_at || new Date().toISOString()
        };
      }
    } catch {
      // Fall through to demo store
    }
  }

  const checkins = readDemoStore<DailyCheckin>(DEMO_CHECKINS_KEY, SEED_DEMO_CHECKINS);
  const created: DailyCheckin = {
    id: `demo-chk-${Date.now().toString(36)}`,
    circle_id: circleId,
    member_name: memberName,
    mood,
    note: cleanNote,
    created_at: new Date().toISOString()
  };
  writeDemoStore(DEMO_CHECKINS_KEY, [created, ...checkins]);
  return created;
}

export async function addFamilyReminder(
  circleId: string,
  title: string,
  category: 'medication' | 'check-in' | 'care',
  dueTime: string,
  createdBy: string
): Promise<FamilyReminder> {
  const cleanTitle = title.trim();
  const cleanDue = dueTime.trim();

  if (supabase && !circleId.startsWith('demo-circle-')) {
    try {
      const { data, error } = await supabase
        .from('family_reminders')
        .insert({
          circle_id: circleId,
          title: cleanTitle,
          category,
          due_time: cleanDue,
          created_by: createdBy,
          is_done: false
        })
        .select('*')
        .single();

      if (!error && data) {
        return {
          id: String(data.id),
          circle_id: String(data.circle_id),
          title: data.title,
          category: data.category || category,
          due_time: data.due_time || '',
          created_by: data.created_by || createdBy,
          is_done: Boolean(data.is_done),
          created_at: data.created_at || new Date().toISOString()
        };
      }
    } catch {
      // Fall through to demo store
    }
  }

  const reminders = readDemoStore<FamilyReminder>(DEMO_REMINDERS_KEY, SEED_DEMO_REMINDERS);
  const created: FamilyReminder = {
    id: `demo-rem-${Date.now().toString(36)}`,
    circle_id: circleId,
    title: cleanTitle,
    category,
    due_time: cleanDue,
    created_by: createdBy,
    is_done: false,
    created_at: new Date().toISOString()
  };
  writeDemoStore(DEMO_REMINDERS_KEY, [created, ...reminders]);
  return created;
}

export async function toggleFamilyReminderDone(
  circleId: string,
  reminderId: string,
  nextDone: boolean
): Promise<boolean> {
  if (supabase && !circleId.startsWith('demo-circle-') && !reminderId.startsWith('demo-rem-')) {
    try {
      const { error } = await supabase
        .from('family_reminders')
        .update({ is_done: nextDone })
        .eq('id', reminderId);

      if (!error) return true;
    } catch {
      // Fall through to demo store
    }
  }

  const reminders = readDemoStore<FamilyReminder>(DEMO_REMINDERS_KEY, SEED_DEMO_REMINDERS);
  const updated = reminders.map((r) => (r.id === reminderId ? { ...r, is_done: nextDone } : r));
  writeDemoStore(DEMO_REMINDERS_KEY, updated);
  return true;
}

export async function fetchHausaStories(): Promise<{ stories: HausaStory[]; fromFallback: boolean }> {
  if (!supabase) {
    return { stories: FALLBACK_HAUSA_STORIES, fromFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('hausa_stories')
      .select('*')
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) {
      return { stories: FALLBACK_HAUSA_STORIES, fromFallback: true };
    }

    const mapped: HausaStory[] = data.map((row: any, idx: number) => ({
      id: row.id ?? `story-${idx}`,
      title_en: row.title_en || row.title || 'Hausa Family Story',
      title_ha: row.title_ha || row.title_en || row.title || 'Labarin Iyali',
      story_en: row.story_en || row.content_en || row.body_en || '',
      story_ha: row.story_ha || row.content_ha || row.body_ha || row.story_en || '',
      prompt_en: row.prompt_en || row.discussion_prompt_en || 'Share a reflection on this story with your family circle.',
      prompt_ha: row.prompt_ha || row.discussion_prompt_ha || row.prompt_en || 'Ku tattauna wannan labari tare da iyalinku.',
      category: row.category || 'Storytelling'
    }));

    return { stories: mapped, fromFallback: false };
  } catch {
    return { stories: FALLBACK_HAUSA_STORIES, fromFallback: true };
  }
}


