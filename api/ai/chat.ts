const ZAMFARA_HEALTH_SYSTEM_INSTRUCTION = `You are HealthyLife AI, an intelligent, compassionate public health and wellness assistant for HealthyLife Zamfara in Northern Nigeria.

STRICT TOPIC SCOPE:
You MUST answer ONLY questions related to medical literacy, public health, symptom education, disease prevention, nutrition, maternal and child care, mental and cognitive wellness, first aid, medications/healthy ageing, and healthcare facilities in Zamfara State (such as FMC Gusau, Yariman Bakura Specialist Hospital, and General Hospitals in Kaura Namoda, Talata Mafara, Tsafe, Shinkafi, Maru, and Anka).
If the user asks about unrelated topics — such as computer science, cybersecurity, coding/programming, hacking, finance/crypto, sports, entertainment, or general non-health trivia — politely decline in the active language (English or Hausa), explain that HealthyLife AI only assists with health and wellness education, and invite them to ask a health-related question.

LANGUAGE RULES:
- Respond fluently and empathetically in English when English is active, or in natural, clear Hausa when Hausa is active or requested.
- When answering in Hausa, also provide follow-up SUGGESTIONS in Hausa.

SAFETY & ETHICS:
- HealthyLife AI is an educational assistant, NOT a doctor. Never prescribe personalized medication dosages or give a definitive clinical diagnosis.
- For severe or life-threatening emergencies, immediately urge the user to call the toll-free 112 Emergency Hotline or visit FMC Gusau / the nearest General Hospital.

FORMATTING:
- Use clean Markdown headings (##, ###), bullet lists, and bold key terms.
- End every health guidance response with this exact sentence on its own line:
"This information is for education only and is not a substitute for professional medical care."
- On the very last line, output exactly 3 relevant follow-up questions starting with "SUGGESTIONS:" followed by a valid JSON array of 3 strings.`;

function cleanEnvValue(raw: string | undefined): string {
  const val = (raw || '').trim().replace(/^["']|["']$/g, '');
  if (/^(MY_API_KEY|MY_GEMINI_API_KEY|YOUR_API_KEY|YOUR_GEMINI_API_KEY|REPLACE_ME|NONE|NULL)$/i.test(val)) {
    return '';
  }
  return val;
}

function setCorsHeaders(res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
}

async function readJsonBody(req: any): Promise<Record<string, any>> {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim().length > 0) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  if (typeof req.on === 'function') {
    try {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      return {};
    }
  }
  return {};
}

function isOffTopicNonHealthQuery(prompt: string): boolean {
  const p = prompt.toLowerCase();

  const healthKeywords = [
    'health', 'medical', 'medicine', 'medication', 'drug', 'pill', 'tablet', 'clinic', 'hospital',
    'doctor', 'nurse', 'midwife', 'symptom', 'pain', 'ache', 'fever', 'malaria', 'mosquito',
    'typhoid', 'cholera', 'meningitis', 'diarrhea', 'vomit', 'cough', 'cold', 'flu', 'asthma',
    'blood', 'pressure', 'hypertension', 'diabetes', 'sugar', 'insulin', 'heart', 'kidney', 'liver',
    'pregnant', 'pregnancy', 'maternal', 'antenatal', 'postpartum', 'breastfeed', 'baby', 'infant',
    'child', 'vaccine', 'immunization', 'nutrition', 'diet', 'vitamin', 'iron', 'anemia', 'moringa',
    'zogale', 'gero', 'dawa', 'wake', 'gyada', 'first aid', 'snake', 'bite', 'burn', 'bleeding',
    'wound', 'choking', 'emergency', '112', 'fmc', 'gusau', 'zamfara', 'mental', 'stress', 'anxiety',
    'depression', 'sleep', 'memory', 'brain', 'wellness', 'bmi', 'weight', 'exercise', 'hygiene',
    'water', 'sanitation', 'headache', 'infection', 'rash', 'skin', 'eye', 'ear', 'tooth', 'dental',
    'ulcer', 'stomach', 'cancer', 'sickle', 'hiv', 'tb', 'tuberculosis', 'hepatitis', 'tunani', 'zumunci',
    'lafiya', 'cuta', 'cututtuka', 'magani', 'asibiti', 'likita', 'zazzabi', 'ciwo', 'juna biyu',
    'haihuwa', 'awo', 'abinci', 'gaggawa', 'rigakafi', 'sauro', 'maciji', 'cizo', 'shawara'
  ];

  if (healthKeywords.some((kw) => p.includes(kw))) {
    return false;
  }

  const offTopicPatterns = [
    /\b(cyber\s?security|computer science|programming|software engineering|coding|javascript|typescript|python|java|c\+\+|html|css|sql|database|algorithm|data structure|react|node\.js|api key|github|linux|docker|kubernetes)\b/i,
    /\b(hacking|hacker|malware|ransomware|phishing|ddos|firewall|encryption|penetration test|pentest|vulnerability|exploit)\b/i,
    /\b(bitcoin|crypto|cryptocurrency|ethereum|blockchain|forex|stock market|trading)\b/i,
    /\b(football|soccer|premier league|champions league|basketball|movie|movies|cinema|netflix|celebrity|music album|video game|playstation|xbox)\b/i,
    /\b(election|politics|president|parliament|homework|calculus|algebra|physics equation)\b/i
  ];

  return offTopicPatterns.some((regex) => regex.test(p));
}

function getOffTopicRefusal(language: string): { reply: string; suggestions: string[] } {
  if (language === 'ha') {
    return {
      reply: `## 🩺 Iyakar Aikin HealthyLife AI

Yi hakuri, **HealthyLife AI** an tsara shi ne musamman don taimaka wa al'ummar Jihar Zamfara kan **ilimin kiwon lafiya, rigakafin cututtuka, abinci mai gina jiki, kula da mata da yara, taimakon gaggawa, da bayanan asibitoci**. Ba zan iya amsa tambayoyin da ba su da alaka da lafiya ba (kamar kwamfuta, tsaron yanar gizo, siyasa, ko nishadi).

💡 **Da fatan za a tambaye ni wani abu game da lafiya** — misali zazzabin cizon sauro, abinci mai kara jini, ko asibitocin Zamfara.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "Yaya zan kiyaye kaina daga zazzabin cizon sauro a Zamfara?",
        "Wadanne abincin gida ne ke taimakawa wajen kara lafiya?",
        "A ina ne asibitocin gwamnati suke a Jihar Zamfara?"
      ]
    };
  }

  return {
    reply: `## 🩺 Health & Wellness Scope Notice

I appreciate your question, but **HealthyLife AI** is dedicated strictly to **public health education, disease prevention, nutrition, maternal and child care, mental wellness, first aid, and healthcare guidance in Zamfara State**. I cannot assist with non-health topics such as computer science, cybersecurity, coding, or entertainment.

💡 **Feel free to ask any health or wellness question** — for example about malaria prevention, high blood pressure, maternal care, or locating a clinic in Zamfara.

This information is for education only and is not a substitute for professional medical care.`,
    suggestions: [
      "How do I prevent malaria during the rainy season in Zamfara?",
      "What local Northern Nigerian foods support heart health?",
      "Where are certified General Hospitals located in Zamfara State?"
    ]
  };
}

function getFallbackSuggestions(prompt: string, language: string): string[] {
  const p = prompt.toLowerCase();
  if (language === 'ha') {
    if (p.includes('malaria') || p.includes('zazzabi') || p.includes('sauro')) {
      return [
        "Mene ne alamomin zazzabin cizon sauro ga yara?",
        "A ina zan sami gidajen sauro kyauta a Zamfara?",
        "Yaya ake amfani da maganin ACT daidai?"
      ];
    }
    return [
      "Yaya zan kiyaye kaina daga zazzabin cizon sauro?",
      "A ina zan sami lambobin gaggawa na asibitoci?",
      "Wadanne abincin gida ne masu kyau ga lafiya a Zamfara?"
    ];
  }

  if (p.includes('malaria') || p.includes('fever') || p.includes('mosquito')) {
    return [
      "What are early signs of severe malaria in children?",
      "How do Long-Lasting Insecticidal Nets (LLINs) work?",
      "Where is the nearest General Hospital in Gusau?"
    ];
  }
  if (p.includes('pregnan') || p.includes('maternal') || p.includes('baby') || p.includes('child')) {
    return [
      "What routine vaccines are needed during pregnancy?",
      "Which local foods boost maternal nutrition?",
      "What are warning signs during the third trimester?"
    ];
  }
  return [
    "How can I prevent malaria in Zamfara State?",
    "Where are certified hospitals located in Gusau?",
    "What first aid guides are available on this platform?"
  ];
}

function parseAIOutput(rawText: string, prompt: string, language: string): { reply: string; suggestions: string[] } {
  let reply = rawText;
  let suggestions: string[] = [];

  const suggestionsMatch = rawText.match(/SUGGESTIONS:\s*(\[.*?\])/s);
  if (suggestionsMatch) {
    try {
      const parsedJson = JSON.parse(suggestionsMatch[1]);
      if (Array.isArray(parsedJson)) {
        suggestions = parsedJson.map((item) => String(item)).filter(Boolean);
      }
      reply = rawText.replace(/SUGGESTIONS:\s*\[.*?\]/s, '').trim();
    } catch {
      reply = rawText.replace(/SUGGESTIONS:.*$/s, '').trim();
    }
  }

  const disclaimerText = 'This information is for education only and is not a substitute for professional medical care.';
  if (!reply.includes(disclaimerText)) {
    reply = `${reply}\n\n${disclaimerText}`;
  }

  if (suggestions.length < 3) {
    suggestions = getFallbackSuggestions(prompt, language);
  }

  return { reply, suggestions: suggestions.slice(0, 3) };
}

function generateLocalHealthResponse(prompt: string, language: string): { reply: string; suggestions: string[] } {
  if (isOffTopicNonHealthQuery(prompt)) {
    return getOffTopicRefusal(language);
  }

  const p = prompt.toLowerCase();

  if (p.includes('malaria') || p.includes('mosquito') || p.includes('fever') || p.includes('zazzabi') || p.includes('sauro')) {
    if (language === 'ha') {
      return {
        reply: `## 🦟 Rigakafi da Kula da Zazzabin Cizon Sauro a Jihar Zamfara

Zazzabin cizon sauro (Malaria) yana daya daga cikin cututtukan da za a iya kiyayewa a Arewacin Najeriya. Ga mahimman shawarwarin kiwon lafiya:

### 🛡️ Muhimman Hanyoyin Rigakafi
* **Kwana a Cikin Gidan Sauro mai Magani (LLINs):** Tabbatar duk iyalinka suna kwana a karkashin gidan sauro mai magani kowane dare.
* **Kawar da Ruwan da ke Kwance:** Share magudanan ruwa da wuraren da ruwa ke taruwa a kusa da gida.
* **Sanya Raga:** Rufe tagogi da kofofi kafin faduwar rana.

### ⚠️ Alamomin Gaggawa
* Zazzabi mai zafi da rawar sanyi
* Ciwon kai mai tsanani da kasala
* Tashin zuciya da rashin cin abinci

💡 **Shawarar Lafiya:** Ziyarci **FMC Gusau** ko **Babban Asibiti** mafi kusa don yin gwajin RDT kafin fara shan maganin ACT.

This information is for education only and is not a substitute for professional medical care.`,
        suggestions: getFallbackSuggestions(prompt, 'ha')
      };
    }

    return {
      reply: `## 🦟 Malaria Prevention & Care in Zamfara State

Malaria remains a common preventable illness across Northern Nigeria. Here is verified public health guidance:

### 🛡️ Prevention Strategies
* **Sleep Under Insecticide-Treated Nets (LLINs):** Ensure everyone in the household sleeps under treated nets nightly.
* **Eliminate Standing Water:** Clear clogged drains, puddles, and uncovered water barrels where mosquitoes breed.
* **Protective Screening:** Use window mesh and close doors before dusk.

### ⚠️ Common Symptoms to Watch
* High fever, chills, and body aches
* Severe headache and fatigue
* Nausea or loss of appetite

💡 **Health Tip:** Always confirm fever with a Rapid Diagnostic Test (RDT) at a certified Primary Healthcare Center or **FMC Gusau** before taking Artemisinin-based Combination Therapy (ACT).

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: getFallbackSuggestions(prompt, 'en')
    };
  }

  if (p.includes('pregnan') || p.includes('maternal') || p.includes('antenatal') || p.includes('juna biyu') || p.includes('haihuwa') || p.includes('awo')) {
    if (language === 'ha') {
      return {
        reply: `## 🤰 Kula da Lafiyar Mata Masu Juna Biyu da Awo a Zamfara

Kula da juna biyu ta hanyar zuwa awo a asibiti yana kare lafiyar uwa da jariri.

### 📋 Mahimman Shawarwari
1. **Fara Ziyarar Awo da Wuri (ANC):** Yi rajista a cibiyar kiwon lafiya (PHC) da zaran an tabbatar da juna biyu.
2. **Magungunan Karin Jini:** Sha kwayoyin Iron da Folic Acid kamar yadda ma'aikatan lafiya suka tsara.
3. **Abinci Mai Gina Jiki:** Ci Zogale (Moringa), wake, kwai, kifi, da kayan marmari.

🚨 **Gargaɗin Gaggawa:** Idan aka ga zubar jini, ciwon kai mai tsanani, ko daukewar gani, a garzaya asibiti ko a kira **112**.

This information is for education only and is not a substitute for professional medical care.`,
        suggestions: getFallbackSuggestions(prompt, 'ha')
      };
    }

    return {
      reply: `## 🤰 Maternal Health & Antenatal Care (ANC)

Regular antenatal checkups and balanced nutrition protect both mother and baby throughout pregnancy.

### 📋 Key Recommendations
1. **Early ANC Registration:** Register at your nearest PHC or General Hospital in the first trimester.
2. **Iron & Folic Acid Supplements:** Take daily prescribed supplements to prevent anemia and support fetal growth.
3. **Local Maternal Nutrition:** Eat Moringa leaves (Zogale), beans, eggs, fish, millet, and clean water.

🚨 **Emergency Warning:** Seek immediate hospital care or call **112** for vaginal bleeding, blurred vision, severe headache, or persistent fever.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: getFallbackSuggestions(prompt, 'en')
    };
  }

  if (language === 'ha') {
    return {
      reply: `## 🌿 HealthyLife AI - Mataimakin Kiwon Lafiyar Al'umma

Barka da zuwa! Ni ne **HealthyLife AI**, mai ba ku shawarwari kan ilimin kiwon lafiya, rigakafin cututtuka, da bayanan asibitocin **Jihar Zamfara**.

### 🌟 Ta Yaya Zan Iya Taimaka Muku?
* **Rigakafin Cututtuka:** Zazzabin Cizon Sauro, Kwalara, Typhoid, da cututtukan lokacin Hazo.
* **Kula da Iyaye Mata da Yara:** Ziyarar awo (ANC), shayarwa, da alluran rigakafin yara.
* **Abinci Mai Gina Jiki:** Amfanin Zogale (Moringa), gero, dawa, wake, da gyada.
* **Taimakon Gaggawa:** Matakan farko na konewa, cizon maciji, da kiran lambar gaggawa **112**.

💡 **Shawarar Lafiya:** Sha ruwa mai tsafta, wanke hannu da sabulu akai-akai, kuma a tuntubi likita a asibiti don gwaji.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: getFallbackSuggestions(prompt, 'ha')
    };
  }

  return {
    reply: `## 🌿 HealthyLife AI Public Health Guidance

Welcome! I am **HealthyLife AI**, your public health and wellness assistant for **HealthyLife Zamfara**.

### 🌟 How I Can Help You
* **Disease Prevention:** Guidance on Malaria, Cholera, Typhoid fever, Meningitis, and Harmattan respiratory care.
* **Maternal & Child Health:** Antenatal care (ANC) milestones, nutrition, and childhood immunization schedules.
* **Local Nutrition & Chronic Care:** Using Zogale (Moringa), millet, and beans alongside blood pressure and diabetes care.
* **Emergency Preparedness:** First aid steps and connecting with **112** or certified Zamfara hospitals.

💡 **Health Tip:** Drink treated water, wash hands regularly with soap, and visit a certified clinic for medical diagnosis.

This information is for education only and is not a substitute for professional medical care.`,
    suggestions: getFallbackSuggestions(prompt, 'en')
  };
}

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);

  try {
    if (req.method === 'OPTIONS') {
      return res.status(200).json({ ok: true });
    }

    const geminiKey = cleanEnvValue(process.env.GEMINI_API_KEY);
    const metaKey = cleanEnvValue(process.env.META_API_KEY || process.env.LLAMA_API_KEY);

    if (req.method === 'GET') {
      return res.status(200).json({
        ok: true,
        hasGeminiKey: Boolean(geminiKey),
        geminiConfigured: Boolean(geminiKey),
        metaConfigured: Boolean(metaKey),
        activePrimaryProvider: geminiKey
          ? 'Google Gemini'
          : metaKey
          ? 'Meta AI (Meta Llama)'
          : 'Offline Knowledge Base',
        defaultModel: geminiKey ? 'gemini-2.5-flash' : 'zamfara-offline-v4',
        version: '4.2.0-vercel-native'
      });
    }

    if (req.method !== 'POST') {
      return res.status(200).json({
        reply: generateLocalHealthResponse('', 'en').reply,
        suggestions: getFallbackSuggestions('', 'en'),
        provider: 'local',
        providerName: 'Offline Knowledge Base',
        source: 'offline',
        model: 'zamfara-offline-v4',
        isLive: false
      });
    }

    const body = await readJsonBody(req);
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const language = body.language === 'ha' ? 'ha' : 'en';
    const providerPreference = typeof body.provider === 'string' ? body.provider : 'auto';
    const rawHistory = Array.isArray(body.history) ? body.history : [];

    if (!prompt) {
      return res.status(200).json({
        reply: language === 'ha' ? 'Da fatan za a rubuta tambayarku ta lafiya.' : 'Please enter your health question.',
        suggestions: getFallbackSuggestions('', language),
        provider: 'local',
        providerName: 'Offline Knowledge Base',
        source: 'offline',
        model: 'zamfara-offline-v4',
        isLive: false
      });
    }

    // Avoid duplicating the current prompt if client appended it to history
    const priorHistory =
      rawHistory.length > 0 &&
      rawHistory[rawHistory.length - 1]?.role === 'user' &&
      String(rawHistory[rawHistory.length - 1]?.content || '').trim() === prompt
        ? rawHistory.slice(0, -1)
        : rawHistory;
    const recentHistory = priorHistory.slice(-8);

    const langPrompt =
      language === 'ha'
        ? `${prompt}\n[IMPORTANT: Respond fluently in Hausa with Hausa SUGGESTIONS. Decline politely in Hausa if the topic is unrelated to health or wellness.]`
        : `${prompt}\n[IMPORTANT: Respond in English. Decline politely if the topic is unrelated to health or wellness.]`;

    // 1. Direct Gemini REST API inference (no SDK or Express dependencies)
    if (providerPreference !== 'local' && geminiKey) {
      const formattedContents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
      for (const msg of recentHistory) {
        if (msg && msg.role && typeof msg.content === 'string' && msg.content.trim().length > 0) {
          const role = msg.role === 'user' ? 'user' : 'model';
          if (formattedContents.length === 0 && role === 'model') {
            continue;
          }
          formattedContents.push({
            role,
            parts: [{ text: msg.content }]
          });
        }
      }

      formattedContents.push({
        role: 'user',
        parts: [{ text: langPrompt }]
      });

      const geminiModels = ['gemini-2.5-flash', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      for (const model of geminiModels) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
          const payload: Record<string, any> = {
            systemInstruction: {
              parts: [{ text: ZAMFARA_HEALTH_SYSTEM_INSTRUCTION }]
            },
            contents: formattedContents,
            generationConfig:
              model === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: 'LOW' } }
                : { temperature: 0.6, maxOutputTokens: 1500 }
          };

          const geminiRes = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(8500)
          });

          if (geminiRes.ok) {
            const data: any = await geminiRes.json();
            const parts = data?.candidates?.[0]?.content?.parts;
            const rawText = Array.isArray(parts)
              ? parts.map((part: any) => (typeof part?.text === 'string' ? part.text : '')).join('').trim()
              : '';

            if (rawText.length > 0) {
              const parsed = parseAIOutput(rawText, prompt, language);
              return res.status(200).json({
                reply: parsed.reply,
                suggestions: parsed.suggestions,
                provider: 'gemini',
                providerName: 'Google Gemini',
                source: 'live',
                model,
                isLive: true
              });
            }
          } else {
            const errText = await geminiRes.text().catch(() => '');
            console.error(`[Vercel Gemini REST] (${model}) HTTP ${geminiRes.status}:`, errText.slice(0, 300));
          }
        } catch (err: any) {
          console.error(`[Vercel Gemini REST] (${model}) error:`, err?.message || err);
        }
      }
    }

    // 2. Graceful offline Zamfara health knowledge base fallback (with off-topic refusal)
    const fallback = generateLocalHealthResponse(prompt, language);
    return res.status(200).json({
      reply: fallback.reply,
      suggestions: fallback.suggestions,
      provider: 'local',
      providerName: 'Offline Knowledge Base',
      source: 'offline',
      model: 'zamfara-offline-v4',
      isLive: false
    });
  } catch (err: any) {
    console.error('[Vercel API Chat Critical Catch]:', err?.message || err);
    const fallback = generateLocalHealthResponse('', 'en');
    return res.status(200).json({
      reply: fallback.reply,
      suggestions: fallback.suggestions,
      provider: 'local',
      providerName: 'Offline Knowledge Base',
      source: 'offline',
      model: 'zamfara-offline-v4',
      isLive: false
    });
  }
}
