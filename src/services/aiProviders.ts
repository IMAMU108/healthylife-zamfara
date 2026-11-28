/**
 * HealthyLife Zamfara - AI Provider Specifications & Grounded Health Engine
 * Meta AI (Meta Llama) Architecture for Meta AI Academy Nigeria 2026
 * 
 * SECURITY DIRECTIVE:
 * All secret API credentials are kept strictly server-side (Express Server / Netlify Serverless Functions).
 * No secret tokens are ever bundled into or accessed from client JavaScript.
 */

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
  liked?: boolean;
  disliked?: boolean;
  provider?: string;
  providerId?: 'meta' | 'gemini' | 'local';
  model?: string;
  isLive?: boolean;
}

export interface AIChatSession {
  id: string;
  title: string;
  timestamp: string;
  messages: AIMessage[];
}

export interface AIProviderResponse {
  reply: string;
  suggestions: string[];
  provider: 'meta' | 'gemini' | 'local';
  providerName: string;
  model: string;
  isLive: boolean;
}

export const ZAMFARA_HEALTH_SYSTEM_INSTRUCTION = `You are HealthyLife AI, an intelligent, compassionate, and highly knowledgeable healthcare assistant for HealthyLife Zamfara in Northern Nigeria.

YOUR MISSION & EXPERTISE:
You provide public health education, preventive wellness guidance, and navigation of local healthcare resources in Zamfara State. You are trained to support both English and Hausa languages.

AREAS OF SPECIALIZATION:
1. Endemic Disease Prevention & Care: Malaria (Plasmodium falciparum), Cholera, Typhoid fever, Meningitis, Seasonal Harmattan respiratory conditions, and Waterborne illnesses.
2. Maternal & Child Health: Antenatal care (ANC) milestones, postpartum care, exclusive breastfeeding for 6 months, routine childhood immunization schedule (BCG, Polio, Pentavalent, Rotavirus, Measles, Yellow Fever).
3. Northern Nigerian Nutrition: Affordable, local nutrient-dense foods including Moringa Oleifera (Zogale), Sorghum (Dawa), Pearl Millet (Gero), Groundnuts (Gyada), Beans (Wake), Baobab fruit (Kuka), and local vegetables to combat anemia and malnutrition.
4. Chronic Disease Management: High Blood Pressure (Hypertension), Type 2 Diabetes, lifestyle habits, salt reduction, and physical movement.
5. First Aid & Trauma Response: Immediate emergency steps for snake bites (Saw-scaled viper), burns, severe bleeding, choking (Heimlich maneuver), and heatstroke.
6. Healthcare Facilities in Zamfara: Recommend registered hospitals such as Federal Medical Centre (FMC) Gusau, Yariman Bakura Specialist Hospital Gusau, General Hospital Kaura Namoda, General Hospital Talata Mafara, General Hospital Tsafe, General Hospital Shinkafi, General Hospital Maru, and General Hospital Anka.

CRITICAL SAFETY & MEDICAL ETHICS RULES:
- HealthyLife AI is an educational assistant, NOT a doctor. Never prescribe individual prescription dosages or diagnose illnesses definitively.
- Never advise anyone to delay emergency medical attention. For life-threatening emergencies, immediately urge the user to call the 112 Toll-Free Emergency Hotline or visit the nearest General Hospital / FMC Gusau.
- Always provide clear, empathetic, and evidence-based health guidance.
- When the user asks in Hausa or specifies Hausa, respond fluently in natural, empathetic Hausa language.

FORMATTING REQUIREMENTS:
- Use clean Markdown with headers (##, ###), bullet lists, bold key terms, and highlighted callouts (💡 **Health Tip:**, ⚠️ **Warning:**, 🚨 **Emergency Notice:**).
- Include Markdown tables for comparative info (such as vaccine schedules or food nutrition) when relevant.

MANDATORY CLOSING DISCLAIMER:
End every clinical or health guidance response with this exact sentence on its own separate line:
"This information is for education only and is not a substitute for professional medical care."

FOLLOW-UP SUGGESTIONS:
On the very last line of your response, output exactly 3 relevant follow-up questions starting with "SUGGESTIONS:" followed by a valid JSON array of strings. Example:
SUGGESTIONS: ["What are early signs of malaria in children?", "Where can I get treated bed nets in Gusau?", "What local foods boost blood levels during pregnancy?"]`;

/**
 * Helper to extract suggestions and guarantee educational disclaimer
 */
export function parseAIOutput(rawText: string, prompt: string, language: string = 'en'): { reply: string; suggestions: string[] } {
  let reply = rawText;
  let suggestions: string[] = [];

  const suggestionsMatch = rawText.match(/SUGGESTIONS:\s*(\[.*?\])/s);
  if (suggestionsMatch) {
    try {
      suggestions = JSON.parse(suggestionsMatch[1]);
      reply = rawText.replace(/SUGGESTIONS:\s*\[.*?\]/s, '').trim();
    } catch {
      reply = rawText.replace(/SUGGESTIONS:.*$/s, '').trim();
    }
  }

  const disclaimerText = "This information is for education only and is not a substitute for professional medical care.";
  if (!reply.includes(disclaimerText)) {
    reply = `${reply}\n\n${disclaimerText}`;
  }

  if (suggestions.length < 3) {
    suggestions = getFallbackSuggestions(prompt, language);
  }

  return { reply, suggestions: suggestions.slice(0, 3) };
}

/**
 * LOCAL GROUNDED PUBLIC HEALTH ENGINE (Zero Network / Offline Fallback)
 * Verified clinical guidelines for Zamfara State, Northern Nigeria
 */
export class LocalHealthProvider {
  id: 'local' = 'local';
  name = 'HealthyLife Knowledge Engine';
  defaultModel = 'zamfara-public-health-v4';

  isConfigured(): boolean {
    return true;
  }

  async generateResponse(
    prompt: string,
    _history: AIMessage[] = [],
    language: string = 'en'
  ): Promise<AIProviderResponse> {
    const response = getGroundedHealthResponse(prompt, language);
    return {
      reply: response.reply,
      suggestions: response.suggestions,
      provider: 'local',
      providerName: 'Offline Public Health Base',
      model: 'zamfara-offline-v4',
      isLive: false
    };
  }
}

/**
 * Grounded Local Healthcare Responses for Northern Nigeria & Zamfara State
 */
export function getGroundedHealthResponse(prompt: string, language: string = 'en'): { reply: string; suggestions: string[] } {
  const p = prompt.toLowerCase();

  if (p.includes('malaria') || p.includes('mosquito') || p.includes('fever') || p.includes('zazzabi') || p.includes('sauro')) {
    if (language === 'ha') {
      return {
        reply: `## 🦟 Rigakafi da Kula da Zazzabin Cizon Sauro a Jihar Zamfara

Zazzabin cizon sauro (Malaria) yana daya daga cikin manyan kalubalen kiwon lafiya da za a iya kiyayewa a Arewacin Najeriya. Ga mahimman shawarwarin Hukumar Lafiya ta Duniya (WHO) da Ma'aikatar Lafiya ta Jihar Zamfara:

### 🛡️ Muhimman Hanyoyin Rigakafi
* **Kwana a Cikin Gidan Sauro mai Magani (LLINs):** Ka tabbatar duk iyalinka suna kwana a karkashin gidan sauro mai magani kowane dare.
* **Kawar da Ruwan da ke Kwance:** Share kwantena na ruwa, magudanan ruwa (gutters), da tafkunan ruwa a kusa da gidaje inda sauro ke hayayyafa.
* **Sanya Kayan Kariya da Raga:** Rufe tagogi da kofofi da ragar sauro kafin faduwar rana.

### ⚠️ Alamomin Da Ya Kamata A Kula Da Su
* Zazzabi mai zafi da rawar sanyi
* Ciwon kai mai tsanani da raunin jiki
* Tashin zuciya da rashin sha'awar cin abinci

💡 **Shawarar Lafiya:** Kada ka sha maganin gargajiya da ba a tabbatar da shi ba don zazzabi mai tsanani. Ziyarci **FMC Gusau** ko **Babban Asibitin Kaura Namoda / Talata Mafara** mafi kusa domin yin gwajin RDT kafin fara shan maganin ACT (kamar Coartem ko Lonart).

This information is for education only and is not a substitute for professional medical care.`,
        suggestions: [
          "Mene ne alamomin zazzabin cizon sauro ga yara?",
          "A ina zan sami gidajen sauro kyauta a Zamfara?",
          "Yaya ake amfani da maganin Coartem daidai?"
        ]
      };
    }

    return {
      reply: `## 🦟 Malaria Prevention & Clinical Management in Zamfara State

Malaria (predominantly caused by *Plasmodium falciparum*) remains a highly prevalent but fully preventable disease across Northern Nigeria. Here is verified public health guidance:

### 🛡️ Proven Prevention Strategies
* **Sleep Under Insecticide-Treated Nets (ITNs/LLINs):** Ensure all household members sleep inside treated nets nightly.
* **Environmental Vector Control:** Eliminate stagnant water pools, clear blocked drains, and seal water storage barrels where female *Anopheles* mosquitoes breed.
* **Protective Screening:** Install fine mesh window nettings and spray indoor living areas before twilight.

### ⚠️ Classic Symptoms Requiring Prompt Diagnostic Testing
* High-grade intermittent fever, chills, and rigors
* Generalized muscular ache, severe frontal headache, and fatigue
* Nausea, vomiting, and loss of appetite

💡 **Health Tip:** Never self-medicate for persistent fevers. Visit your nearest Primary Healthcare Center or General Hospital in Gusau for a Rapid Diagnostic Test (RDT) before initiating Artemisinin-based Combination Therapy (ACT).

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "What are danger signs of severe cerebral malaria in children?",
        "Where can I find free rapid diagnostic tests in Gusau?",
        "How is intermittent preventive treatment (IPTp) given in pregnancy?"
      ]
    };
  }

  if (p.includes('pregnan') || p.includes('maternal') || p.includes('antenatal') || p.includes('juna biyu') || p.includes('haihuwa') || p.includes('awo')) {
    if (language === 'ha') {
      return {
        reply: `## 🤰 Kula da Lafiyar Mata Masu Juna Biyu da Awo a Zamfara

Kula da juna biyu ta hanyar zuwa awo a asibiti yana da matukar muhimmanci ga lafiyar uwa da jaririn da ke ciki.

### 📋 Mahimman Shawarwari
1. **Fara Ziyarar Awo da Wuri (ANC):** Yi rajista a Cibiyar Kiwon Lafiya ta Farko (PHC) mafi kusa da zaran an tabbatar da juna biyu.
2. **Shan Magungunan Karin Jini:** Sha kwayoyin Iron da Folic Acid kowace rana kamar yadda ungozoma ko likita suka tsara.
3. **Rigakafin Zazzabi a Ciki (IPTp):** Karbi maganin rigakafin zazzabin cizon sauro da ake bayarwa daga wata na hudu na ciki.
4. **Abinci Mai Gina Jiki:** Ci abinci masu wadata da sinadarin iron kamar Zogale (Moringa), wake, kwai, kifi, da 'ya'yan itatuwa.

🚨 **Gargaɗin Gaggawa:** Nemi kulawar asibiti nan take idan kin ga zubar jini, ciwon kai mai tsanani da daukewar gani, zazzabi, ko ciwon ciki mai tsanani.

This information is for education only and is not a substitute for professional medical care.`,
        suggestions: [
          "Wadanne alluran rigakafi ake yi wa mata masu juna biyu?",
          "Wadanne abincin gida ne ke kara jini da sauri?",
          "A ina ake samun sabis na haihuwa kyauta a Gusau?"
        ]
      };
    }

    return {
      reply: `## 🤰 Maternal Health & Antenatal Care (ANC) Guidelines

Ensuring a safe pregnancy and delivery requires systematic antenatal monitoring, proper micronutrient supplementation, and birth preparedness at certified healthcare centers in Zamfara State.

### 📋 Core Clinical Recommendations
1. **Early Antenatal Registration:** Register at your local Primary Healthcare Center (PHC) or General Hospital in the first trimester. Attend at least 4–8 focused ANC visits.
2. **Iron & Folic Acid Supplementation (IFA):** Take daily prescribed iron/folic acid to prevent maternal anemia and support fetal neural development.
3. **Intermittent Preventive Treatment for Malaria (IPTp):** Receive monthly preventive sulfadoxine-pyrimethamine doses starting in the second trimester.
4. **Locally Sourced Maternal Nutrition:** Consume iron-rich foods such as Moringa leaves (Zogale), enriched millet porridge, legumes, eggs, and clean drinking water.

🚨 **Emergency Red Flags:** Seek immediate emergency care at FMC Gusau or Yeriman Bakura Hospital if you experience vaginal bleeding, severe epigastric pain, persistent vomiting, or blurred vision.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "What vaccines are mandatory during pregnancy?",
        "How can Moringa leaves be prepared safely for nutrition?",
        "Where are 24/7 maternity facilities located in Zamfara?"
      ]
    };
  }

  if (p.includes('snake') || p.includes('maciji') || p.includes('bite') || p.includes('cizo')) {
    return {
      reply: `## 🐍 Emergency First Aid for Venomous Snake Bites

Snakebite envenomation (frequently from carpet vipers or spitting cobras) is a critical emergency in Northern Nigerian agricultural communities.

### 🚨 Critical Do's
1. **Immobilize the Victim:** Keep the person calm and completely still. Any movement speeds up venom circulation through the bloodstream.
2. **Keep the Bitten Limb Below Heart Level:** Position the arm or leg at or slightly below heart level.
3. **Remove Constrictions:** Immediately take off rings, bangles, tight bracelets, or footwear before acute swelling develops.
4. **Transport Rapidly:** Evacuate immediately to **FMC Gusau** or the nearest General Hospital that stocks Polyvalent Anti-Snake Venom (ASV).

### 🚫 STRICT DONT'S
* ❌ **DO NOT cut the wound** with razor blades or attempt incisions.
* ❌ **DO NOT attempt to suck venom out** by mouth.
* ❌ **DO NOT apply tight tourniquets** or ropes, which cause gangrene and tissue death.
* ❌ **DO NOT apply traditional black stones, battery acid, or herbs** to the wound.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "Which hospitals in Zamfara stock anti-snake venom?",
        "What are the immediate symptoms of viper envenomation?",
        "What is the emergency ambulance hotline for Gusau?"
      ]
    };
  }

  // General public health overview
  if (language === 'ha') {
    return {
      reply: `## 🌿 HealthyLife AI - Mataimakin Kiwon Lafiyar Al'umma

Barka da zuwa! Ni ne **HealthyLife AI**, mai ba ku shawarwari kan ilimin kiwon lafiya, rigakafin cututtuka, da bayanan asibitocin **Jihar Zamfara**.

### 🌟 Ta Yaya Zan Iya Taimaka Muku?
* **Rigakafin Cututtuka:** Bayani kan Zazzabin Cizon Sauro, Kwalara, Typhoid, da cututtukan lokacin Hazo.
* **Kula da Iyaye Mata da Yara:** Ziyarar awo (ANC), shayarwa da nonon uwa zalla, da alluran rigakafi na yara.
* **Abinci Mai Gina Jiki:** Amfanin Zogale (Moringa), gero, dawa, wake, da tsarin abinci mai lafiya.
* **Taimakon Gaggawa:** Matakan farko na konewa, cizon maciji, raunuka, da kiran lambar gaggawa **112**.

💡 **Shawarar Lafiya:** Tsaftace muhallinku, sha ruwa mai tsafta, kuma a koyaushe a ziyarci likitoci a asibiti don tantance rashin lafiya.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "Yaya zan kiyaye kaina daga zazzabin cizon sauro a Zamfara?",
        "A ina ne asibitocin gwamnati a Gusau da Kaura Namoda?",
        "Wadanne matakai ne na farko idan mutum ya kone da wuta?"
      ]
    };
  }

  return {
    reply: `## 🌿 HealthyLife AI Public Health Advisory

Welcome! I am **HealthyLife AI**, your public health and wellness assistant for **HealthyLife Zamfara**. I am here to provide verified medical education, disease prevention strategies, and navigation of healthcare facilities across Zamfara State.

### 🌟 How I Can Assist You
* **Epidemiology & Prevention:** Detailed advice on Malaria, Cholera, Typhoid fever, Meningitis, and seasonal Harmattan wellness.
* **Maternal & Pediatric Health:** Guidance on Antenatal Care (ANC) milestones, routine childhood vaccinations, and infant feeding.
* **Local Nutrition & Lifestyle:** Utilizing indigenous Northern superfoods (Moringa/Zogale, Sorghum, Millet) for balanced nourishment, managing Hypertension and Diabetes.
* **Emergency Preparedness:** First aid steps for snakebites, severe burns, active bleeding, and accessing regional emergency hotlines (**112**).

💡 **Health Advisory:** Always boil or treat household drinking water, wash hands regularly with soap, and consult certified doctors at registered hospitals for personal diagnosis.

This information is for education only and is not a substitute for professional medical care.`,
    suggestions: [
      "How do I prevent malaria transmission during rainy season?",
      "Where are certified General Hospitals located across Zamfara?",
      "What are the benefits of Moringa (Zogale) for maternal health?"
    ]
  };
}

export function getFallbackSuggestions(prompt: string, language: string = 'en'): string[] {
  const p = prompt.toLowerCase();
  if (language === 'ha') {
    if (p.includes('zazzabi') || p.includes('sauro') || p.includes('cizo')) {
      return [
        "Mene ne alamomin zazzabin cizon sauro ga yara?",
        "Yaya ake amfani da gidan sauro mai magani?",
        "A ina zan sami asibitin gaggawa a Gusau?"
      ];
    }
    return [
      "Yaya zan kiyaye kaina daga zazzabin cizon sauro?",
      "A ina zan sami lambobin gaggawa na asibitoci?",
      "Wadanne abincin gida ne masu kyau ga lafiya a Zamfara?"
    ];
  }

  if (p.includes('malaria') || p.includes('fever')) {
    return [
      "What are early signs of severe malaria in children?",
      "How to use insecticidal bed nets properly?",
      "Where is the nearest General Hospital in Gusau?"
    ];
  }
  if (p.includes('pregnan') || p.includes('maternal')) {
    return [
      "What routine vaccines are needed during pregnancy?",
      "Which local foods boost hemoglobin levels?",
      "What are emergency danger signs in pregnancy?"
    ];
  }
  if (p.includes('diabet') || p.includes('pressure') || p.includes('sugar')) {
    return [
      "What is a healthy blood pressure reading for adults?",
      "Which local Northern Nigerian foods are low glycemic?",
      "How often should hypertension patients get checked?"
    ];
  }
  return [
    "How can I prevent malaria in Zamfara State?",
    "Where can I find emergency medical contacts in Gusau?",
    "What first aid guides are available on this platform?"
  ];
}
