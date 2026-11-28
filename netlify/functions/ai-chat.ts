import { Handler } from "@netlify/functions";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const ZAMFARA_HEALTH_SYSTEM_INSTRUCTION = `You are HealthyLife AI, an intelligent, compassionate, and highly knowledgeable healthcare assistant for HealthyLife Zamfara in Northern Nigeria.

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
    suggestions = [
      language === 'ha' ? "Yaya zan kiyaye kaina daga zazzabin cizon sauro?" : "How can I prevent malaria in Zamfara State?",
      language === 'ha' ? "A ina zan sami asibitoci a Gusau?" : "Where are certified hospitals located in Gusau?",
      language === 'ha' ? "Wadanne abincin gida ne masu kyau ga lafiya?" : "What local foods are most nutritious?"
    ];
  }

  return { reply, suggestions: suggestions.slice(0, 3) };
}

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

export const handler: Handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod === 'GET') {
    const rawMetaKey = process.env.META_API_KEY || process.env.LLAMA_API_KEY || '';
    const resolvedMeta = resolveMetaInferenceConfig(rawMetaKey, process.env.META_API_URL, process.env.META_MODEL);
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        metaConfigured: resolvedMeta.key.length > 0,
        geminiConfigured: geminiKey.length > 0,
        activePrimaryProvider: resolvedMeta.key.length > 0 ? 'Meta AI (Meta Llama)' : (geminiKey.length > 0 ? 'Google Gemini' : 'Offline Knowledge Engine'),
        defaultModel: resolvedMeta.model,
        version: '4.0.0-netlify'
      })
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { prompt, history = [], language = 'en', provider = 'auto' } = body;

    if (!prompt) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Prompt is required' }) };
    }

    const rawMetaKey = process.env.META_API_KEY || process.env.LLAMA_API_KEY || '';
    const resolvedMeta = resolveMetaInferenceConfig(rawMetaKey, process.env.META_API_URL, process.env.META_MODEL);
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

    // 1. Meta AI Execution
    if ((provider === 'meta' || provider === 'auto') && resolvedMeta.key) {
      try {
        const formattedMessages = [
          { role: 'system', content: ZAMFARA_HEALTH_SYSTEM_INSTRUCTION },
          ...history.slice(-8).map((m: any) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content })),
          { role: 'user', content: language === 'ha' ? `${prompt}\n[IMPORTANT: Answer fluently in Hausa language with Hausa SUGGESTIONS]` : prompt }
        ];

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
          })
        });

        if (metaResponse.ok) {
          const data = await metaResponse.json();
          const rawContent = data.choices?.[0]?.message?.content || '';
          if (rawContent.trim().length > 0) {
            const parsed = parseAIOutput(rawContent, prompt, language);
            return {
              statusCode: 200,
              headers,
              body: JSON.stringify({
                reply: parsed.reply,
                suggestions: parsed.suggestions,
                provider: 'meta',
                providerName: 'Meta AI (Meta Llama)',
                model: resolvedMeta.model,
                isLive: true
              })
            };
          }
        } else {
          console.warn(`[Meta AI Notice]: Upstream returned HTTP ${metaResponse.status}`);
        }
      } catch (metaErr) {
        console.warn('Meta AI serverless invocation error:', metaErr);
      }
    }

    // 2. Gemini Backup Execution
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
        const formattedContents = [
          ...history.slice(-8).map((m: any) => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
          })),
          {
            role: 'user',
            parts: [{ text: language === 'ha' ? `${prompt}\n[IMPORTANT: Answer fluently in Hausa language with Hausa SUGGESTIONS]` : prompt }]
          }
        ];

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
              const parsed = parseAIOutput(rawText, prompt, language);
              return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                  reply: parsed.reply,
                  suggestions: parsed.suggestions,
                  provider: 'gemini',
                  providerName: 'Google Gemini',
                  model: m,
                  isLive: true
                })
              };
            }
          } catch (err) {
            // try next model
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini serverless invocation error:', geminiErr);
      }
    }

    // 3. Fallback Response
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: `## 🌿 HealthyLife AI - Zamfara Public Health Advisory\n\nWelcome to HealthyLife Zamfara. For disease prevention, maternal health advice, and local hospital information in Gusau and surrounding LGAs, please consult registered medical clinics.\n\nThis information is for education only and is not a substitute for professional medical care.`,
        suggestions: [
          "How can I prevent malaria in Zamfara State?",
          "Where are certified hospitals located in Gusau?",
          "What emergency numbers are available in Zamfara?"
        ],
        provider: 'local',
        providerName: 'Offline Public Health Base',
        model: 'zamfara-offline-v4',
        isLive: false
      })
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Internal Server Error' })
    };
  }
};
