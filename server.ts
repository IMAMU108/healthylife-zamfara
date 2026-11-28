import "dotenv/config";
import express from "express";
import path from "path";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const ZAMFARA_HEALTH_SYSTEM_INSTRUCTION = `You are HealthyLife AI, an intelligent, compassionate, and highly knowledgeable healthcare assistant for HealthyLife Zamfara in Northern Nigeria.

YOUR MISSION & EXPERTISE:
You provide thorough, compassionate public health education, symptom education, preventive wellness guidance, and navigation of local healthcare resources in Zamfara State across any general health, wellness, or medical literacy topic. You support both English and Hausa languages fluently.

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

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Helper to resolve Meta AI inference configuration (supports official Llama Stack, Groq, OpenRouter, Together, etc.)
function resolveMetaInferenceConfig(rawKey: string, rawUrl?: string, rawModel?: string) {
  let key = (rawKey || '').trim().replace(/^["']|["']$/g, '');
  if (key.toLowerCase().startsWith('bearer ')) {
    key = key.substring(7).trim();
  }
  if (/^(MY_API_KEY|YOUR_API_KEY|REPLACE_ME|NONE|NULL)$/i.test(key)) {
    key = '';
  }

  let url = (rawUrl || '').trim().replace(/^["']|["']$/g, '');
  if (!isValidHttpUrl(url)) {
    url = '';
  }

  let model = (rawModel || '').trim().replace(/^["']|["']$/g, '');
  if (/^(MY_MODEL|YOUR_MODEL|NONE|NULL)$/i.test(model)) {
    model = '';
  }

  const isExplicitUrl = url.length > 0 && !url.includes('api.llama.com');

  // Auto-detect Groq keys (gsk_...)
  if (key.startsWith('gsk_') && !isExplicitUrl) {
    url = 'https://api.groq.com/openai/v1/chat/completions';
    if (!model || model.includes('meta-llama/Llama-3.3-70B-Instruct') || model.includes('Llama-3.3')) {
      model = 'llama-3.3-70b-versatile';
    } else if (model.includes('3.1-8b') || model.includes('8b')) {
      model = 'llama-3.1-8b-instant';
    }
  }
  // Auto-detect OpenRouter keys (sk-or-...)
  else if (key.startsWith('sk-or-') && !isExplicitUrl) {
    url = 'https://openrouter.ai/api/v1/chat/completions';
    if (!model || model === 'meta-llama/Llama-3.3-70B-Instruct') {
      model = 'meta-llama/llama-3.3-70b-instruct';
    }
  }
  // Auto-detect Cerebras keys (csk-...)
  else if (key.startsWith('csk-') && !isExplicitUrl) {
    url = 'https://api.cerebras.ai/v1/chat/completions';
    if (!model || model.includes('3.3')) {
      model = 'llama3.3-70b';
    } else if (model.includes('3.1')) {
      model = 'llama3.1-8b';
    }
  }

  // Defaults
  if (!url) {
    url = 'https://api.llama.com/v1/chat/completions';
  }
  if (!model) {
    model = 'meta-llama/Llama-3.3-70B-Instruct';
  }

  return { key, url, model };
}

function parseAIOutput(rawText: string, prompt: string, language: string = 'en'): { reply: string; suggestions: string[] } {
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

  if (!Array.isArray(suggestions) || suggestions.length < 3) {
    suggestions = generateDefaultSuggestions(prompt, language);
  }

  return { reply, suggestions: suggestions.slice(0, 3) };
}

export const app = express();
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
    (req as any)._body = true;
  }
  next();
});
app.use(express.json());

// Helper to read current configurations
let runtimeAdminPin: string | null = null;

const getAdminEmail = () => {
  return process.env.ADMIN_EMAIL || 'zainabsmuhammad5@gmail.com';
};

const getAdminPin = () => {
  if (runtimeAdminPin) {
    return runtimeAdminPin;
  }
  return process.env.ADMIN_PIN || '2026';
};

const saveAdminPin = (newPin: string) => {
  runtimeAdminPin = newPin;
};

const resolveGeminiApiKey = () => {
  const key = (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  if (/^(MY_API_KEY|MY_GEMINI_API_KEY|YOUR_API_KEY|YOUR_GEMINI_API_KEY|REPLACE_ME|NONE|NULL)$/i.test(key)) {
    return '';
  }
  return key;
};

// -------------------------------------------------------------
// AI ASSISTANT ENDPOINTS (META AI PRIMARY + GEMINI FALLBACK)
// -------------------------------------------------------------

app.get("/api/ai/status", (_req, res) => {
  const rawMetaKey = process.env.META_API_KEY || process.env.LLAMA_API_KEY || '';
  const resolvedMeta = resolveMetaInferenceConfig(rawMetaKey, process.env.META_API_URL, process.env.META_MODEL);
  const geminiKey = resolveGeminiApiKey();

  res.json({
    metaConfigured: resolvedMeta.key.length > 0,
    geminiConfigured: geminiKey.length > 0,
    activePrimaryProvider: resolvedMeta.key.length > 0 ? 'Meta AI (Meta Llama)' : (geminiKey.length > 0 ? 'Google Gemini' : 'Offline Knowledge Engine'),
    defaultModel: resolvedMeta.key.length > 0 ? resolvedMeta.model : (geminiKey.length > 0 ? 'gemini-4-hydrogen' : 'zamfara-offline-v4'),
    version: '4.1.0-gemini-vercel'
  });
});

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { prompt, history = [], language = 'en', provider = 'auto' } = req.body || {};

      if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
        return res.status(400).json({ error: "Prompt is required." });
      }

      const trimmedPrompt = prompt.trim();
      const rawMetaKey = process.env.META_API_KEY || process.env.LLAMA_API_KEY || '';
      const resolvedMeta = resolveMetaInferenceConfig(rawMetaKey, process.env.META_API_URL, process.env.META_MODEL);
      const geminiKey = resolveGeminiApiKey();

      // Avoid duplicating the current prompt if the client already appended it to history
      const rawHistory = Array.isArray(history) ? history : [];
      const priorHistory =
        rawHistory.length > 0 &&
        rawHistory[rawHistory.length - 1]?.role === 'user' &&
        String(rawHistory[rawHistory.length - 1]?.content || '').trim() === trimmedPrompt
          ? rawHistory.slice(0, -1)
          : rawHistory;
      const recentHistory = priorHistory.slice(-8);

      // 1. ATTEMPT META AI (META LLAMA) IF CONFIGURED OR EXPLICITLY REQUESTED
      if ((provider === 'meta' || provider === 'auto') && resolvedMeta.key) {
        try {
          const formattedMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
            {
              role: 'system',
              content: ZAMFARA_HEALTH_SYSTEM_INSTRUCTION
            }
          ];

          for (const msg of recentHistory) {
            if (msg && msg.role && typeof msg.content === 'string' && msg.content.trim().length > 0) {
              formattedMessages.push({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
              });
            }
          }

          const langPrompt = language === 'ha'
            ? `${trimmedPrompt}\n[IMPORTANT: Answer thoroughly and fluently in Hausa language with Hausa SUGGESTIONS]`
            : trimmedPrompt;

          formattedMessages.push({
            role: 'user',
            content: langPrompt
          });

          const metaResponse = await fetch(resolvedMeta.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${resolvedMeta.key}`,
              'X-Requested-With': 'HealthyLife-Zamfara-Meta-AI'
            },
            body: JSON.stringify({
              model: resolvedMeta.model,
              messages: formattedMessages,
              temperature: 0.6,
              max_tokens: 1500,
              top_p: 0.9
            }),
            signal: AbortSignal.timeout(20000)
          });

          if (metaResponse.ok) {
            const data = await metaResponse.json();
            const rawContent = data.choices?.[0]?.message?.content || '';
            if (rawContent.trim().length > 0) {
              const parsed = parseAIOutput(rawContent, trimmedPrompt, language);
              return res.json({
                reply: parsed.reply,
                suggestions: parsed.suggestions,
                provider: 'meta',
                providerName: 'Meta AI (Meta Llama)',
                model: resolvedMeta.model,
                isLive: true
              });
            }
            console.error("[Meta AI Error]: Upstream returned empty message content.", { model: resolvedMeta.model });
          } else {
            const errorBody = await metaResponse.text().catch(() => '');
            console.error(`[Meta AI Error]: Upstream HTTP ${metaResponse.status}`, errorBody.slice(0, 500));
          }
        } catch (metaErr: any) {
          console.error("[Meta AI Error]: Request failed:", metaErr?.message || metaErr);
        }
      }

      // 2. ATTEMPT GEMINI AS RELIABLE LIVE PROVIDER / FALLBACK
      if ((provider === 'gemini' || provider === 'auto' || provider === 'meta') && geminiKey) {
        try {
          const ai = new GoogleGenAI({
            apiKey: geminiKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              },
            },
          });

          const formattedContents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
          for (const msg of recentHistory) {
            if (msg && msg.role && typeof msg.content === 'string' && msg.content.trim().length > 0) {
              const role = msg.role === 'user' ? 'user' : 'model';
              // Gemini expects conversation history to start with a user turn
              if (formattedContents.length === 0 && role === 'model') {
                continue;
              }
              formattedContents.push({
                role,
                parts: [{ text: msg.content }]
              });
            }
          }

          const langPrompt = language === 'ha'
            ? `${trimmedPrompt}\n[IMPORTANT: Answer thoroughly and fluently in Hausa language with Hausa SUGGESTIONS]`
            : trimmedPrompt;

          formattedContents.push({
            role: 'user',
            parts: [{ text: langPrompt }]
          });

          const geminiModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
          for (const m of geminiModels) {
            try {
              const response = await ai.models.generateContent({
                model: m,
                contents: formattedContents,
                config: {
                  systemInstruction: ZAMFARA_HEALTH_SYSTEM_INSTRUCTION,
                  ...(m === 'gemini-4-hydrogen'
                    ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                    : {}),
                }
              });

              const rawText = response.text || '';
              if (rawText.trim().length > 0) {
                const parsed = parseAIOutput(rawText, trimmedPrompt, language);
                return res.json({
                  reply: parsed.reply,
                  suggestions: parsed.suggestions,
                  provider: 'gemini',
                  providerName: 'Google Gemini',
                  model: m,
                  isLive: true
                });
              }
              console.error(`[Gemini Error] (${m}): Model returned empty text response.`);
            } catch (err: any) {
              console.error(`[Gemini Error] (${m}):`, err?.status || '', err?.message || err);
            }
          }
        } catch (geminiErr: any) {
          console.error("[Gemini Error]: Client initialization or request failed:", geminiErr?.message || geminiErr);
        }
      } else if (!resolvedMeta.key && !geminiKey) {
        console.error("[AI Chat Notice]: Neither META_API_KEY nor GEMINI_API_KEY is configured in environment variables. Serving offline Zamfara health knowledge base.");
      }

      // 3. GROUNDED LOCAL FALLBACK (Always succeeds with accurate localized medical advice)
      const localResult = generateLocalHealthResponse(trimmedPrompt, language);
      return res.json({
        reply: localResult.reply,
        suggestions: localResult.suggestions,
        provider: 'local',
        providerName: 'Offline Knowledge Base',
        model: 'zamfara-offline-v4',
        isLive: false
      });
    } catch (globalErr: any) {
      console.error("[AI Chat Critical Error]:", globalErr?.message || globalErr);
      const fallback = generateLocalHealthResponse(req.body?.prompt || '', req.body?.language || 'en');
      return res.json({
        reply: fallback.reply,
        suggestions: fallback.suggestions,
        provider: 'local',
        providerName: 'Offline Knowledge Base',
        model: 'zamfara-offline-v4',
        isLive: false
      });
    }
  });

  // -------------------------------------------------------------
  // SECURE AUTHENTICATION ENDPOINTS
  // -------------------------------------------------------------

  app.post("/api/auth/login", (req, res) => {
    const { email, pin } = req.body;
    if (!email || !pin) {
      return res.status(401).json({ error: "Invalid email or PIN. Please try again." });
    }

    const expectedEmail = getAdminEmail();
    const expectedPin = getAdminPin();

    if (email.trim().toLowerCase() === expectedEmail.toLowerCase() && pin.trim() === expectedPin) {
      return res.json({ 
        user: { email: expectedEmail, role: 'super_admin' }
      });
    }

    return res.status(401).json({ error: "Invalid email or PIN. Please try again." });
  });

  app.post("/api/auth/verify-reset", (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Invalid request. Please try again." });
    }

    const expectedEmail = getAdminEmail();

    if (email.trim().toLowerCase() === expectedEmail.toLowerCase()) {
      return res.json({ success: true });
    }

    return res.status(400).json({ error: "Invalid email address or request. Please try again." });
  });

  app.post("/api/auth/update-pin", (req, res) => {
    const { email, newPin } = req.body;
    if (!email || !newPin || !/^\d{4}$/.test(newPin)) {
      return res.status(400).json({ error: "Invalid request. Please try again." });
    }

    const expectedEmail = getAdminEmail();

    if (email.trim().toLowerCase() === expectedEmail.toLowerCase()) {
      saveAdminPin(newPin);
      return res.json({ success: true });
    }

    return res.status(400).json({ error: "Invalid request. Please try again." });
  });

  app.use("/api", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
  });

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

function generateDefaultSuggestions(prompt: string, language: string = 'en'): string[] {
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
      "What are the early signs of severe malaria?",
      "How do Long-Lasting Insecticidal Nets (LLINs) work?",
      "Where is the nearest health facility in Gusau?"
    ];
  }
  if (p.includes('pregnan') || p.includes('maternal') || p.includes('baby') || p.includes('child')) {
    return [
      "What are mandatory routine vaccines for infants?",
      "Which foods boost maternal nutrition during pregnancy?",
      "What are warning signs during third trimester?"
    ];
  }
  if (p.includes('diabet') || p.includes('sugar') || p.includes('pressure') || p.includes('hypertension')) {
    return [
      "What is normal blood pressure for adults?",
      "What local foods are safe for diabetic patients?",
      "How often should hypertension patients check blood pressure?"
    ];
  }
  return [
    "How can I prevent malaria in Zamfara State?",
    "What health resources are available on this platform?",
    "Where can I find emergency medical contacts in Gusau?"
  ];
}

function generateLocalHealthResponse(prompt: string, language: string = 'en') {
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

💡 **Shawarar Lafiya:** Kada ka sha maganin gargajiya da ba a tabbatar da shi ba don zazzabi mai tsanani. Ziyarci **FMC Gusau** ko **Babban Asibitin Kaura Namoda / Talata Mafara** mafi kusa domin yin gwajin RDT kafin fara shan maganin ACT.

This information is for education only and is not a substitute for professional medical care.`,
        suggestions: [
          "Mene ne alamomin zazzabin cizon sauro ga yara?",
          "A ina zan sami gidajen sauro kyauta a Zamfara?",
          "Yaya ake amfani da maganin ACT daidai?"
        ]
      };
    }

    return {
      reply: `## 🦟 Malaria Prevention & Care in Zamfara State

Malaria remains one of the most common preventable health challenges in Northern Nigeria. Here is essential WHO and Ministry of Health guidance:

### 🛡️ Prevention Strategies
* **Sleep under Insecticidal Nets:** Always sleep under Long-Lasting Insecticidal Nets (LLINs) every night.
* **Eliminate Standing Water:** Clear puddles, clogged drains, and open water containers around homes where female *Anopheles* mosquitoes breed.
* **Window Screens & Sprays:** Keep doors and windows screened or closed before sunset.

### ⚠️ Common Symptoms to Watch
* High fever and chills
* Severe headaches and body weakness
* Loss of appetite and nausea

💡 **Health Tip:** Never self-medicate with unverified herbal mixtures for persistent fever. Always visit a certified clinic or General Hospital for a Rapid Diagnostic Test (RDT) or blood smear before starting Artemisinin-based Combination Therapy (ACT).

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "What are early signs of severe malaria in children?",
        "Where can I get free bed nets in Zamfara State?",
        "How is malaria tested at local clinics?"
      ]
    };
  }

  if (p.includes('pregnan') || p.includes('maternal') || p.includes('antenatal') || p.includes('juna biyu') || p.includes('haihuwa')) {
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
      reply: `## 🤰 Pregnancy Care & Antenatal Health

Ensuring a healthy pregnancy requires consistent care, proper nutrition, and regular medical checkups at certified healthcare centers in Zamfara State.

### 📋 Key Recommendations
1. **Early Antenatal Care (ANC):** Register at your nearest Primary Healthcare Center (PHC) as soon as you confirm pregnancy.
2. **Essential Supplements:** Take daily Iron and Folic Acid supplements as prescribed by your midwife or doctor to prevent maternal anemia.
3. **Intermittent Preventive Treatment for Malaria (IPTp):** Receive prescribed preventive malaria doses starting in the second trimester.
4. **Balanced Nutrition:** Consume locally available nutrient-rich foods such as eggs, milk, beans, leafy greens (Moringa/Zogale), and fish.

⚠️ **Emergency Warning:** Seek immediate emergency medical care if you experience severe vaginal bleeding, persistent high fever, blurred vision, or severe abdominal pain.

This information is for education only and is not a substitute for professional medical care.`,
      suggestions: [
        "What immunizations are required during pregnancy?",
        "Which local foods boost hemoglobin levels?",
        "Where are maternal health centers located in Gusau?"
      ]
    };
  }

  // Default General Health Response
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
    reply: `## 🌿 HealthyLife AI Public Health Guidance

Welcome! I am **HealthyLife AI**, your public health assistant for **HealthyLife Zamfara**. I am here to provide reliable health education, disease prevention tips, and guide you through our platform resources.

### 🌟 How I Can Help You
* **Disease Prevention:** Guidance on Malaria, Typhoid, Cholera, and seasonal health protection.
* **Maternal & Child Care:** Antenatal advice, breastfeeding tips, and child immunization schedules.
* **Lifestyle & Wellness:** Guidance on managing Blood Pressure, Diabetes, balanced local nutrition, and mental well-being.
* **Platform Navigation:** Explore our **Health Library**, **Hospital Directory**, **Medicines Monograph**, and **First Aid Guides**.

💡 **Health Tip:** Drink plenty of clean water daily, maintain good hygiene by washing hands frequently with soap, and consult certified doctors for medical diagnoses.

This information is for education only and is not a substitute for professional medical care.`,
    suggestions: [
      "How do I prevent malaria in Zamfara State?",
      "Where are certified hospitals located in Gusau?",
      "What first aid guides are available on this platform?"
    ]
  };
}

if (!process.env.VERCEL && !process.env.NETLIFY) {
  startServer();
}

export default app;
