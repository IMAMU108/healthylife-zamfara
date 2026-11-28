/**
 * HealthyLife Zamfara - AI Health Assistant Service
 * Production Meta AI Integration (Meta Llama 3.3/3.1) with High-Security Architecture
 * Designed for Meta AI Academy Nigeria 2026 Submission
 *
 * ARCHITECTURAL INTEGRITY:
 * - 100% Server-Side Secret Key Protection (Keys stored in environment variables, never in client bundle)
 * - Transparent Support for Express Server (Container/Local) & Netlify Serverless Functions (Netlify Deploy)
 * - Deterministic, verified Offline Public Health Knowledge Engine for Zero-Downtime resilience
 */

import {
  AIMessage,
  AIChatSession,
  LocalHealthProvider,
  getFallbackSuggestions,
  parseAIOutput
} from './aiProviders';

export type { AIMessage, AIChatSession };

export interface AIResponse {
  reply: string;
  suggestions: string[];
  provider: 'meta' | 'gemini' | 'local';
  providerName: string;
  model: string;
  isLive: boolean;
}

export interface AIStatus {
  metaConfigured: boolean;
  geminiConfigured: boolean;
  activePrimaryProvider: string;
  defaultModel: string;
  isServerReachable: boolean;
  version: string;
}

const STORAGE_SESSIONS_KEY = 'hlz_ai_chat_sessions_v4';
const STORAGE_ACTIVE_SESSION_KEY = 'hlz_ai_active_session_id_v4';
const STORAGE_PREFERRED_PROVIDER_KEY = 'hlz_ai_preferred_provider';

const localProvider = new LocalHealthProvider();

/**
 * Check if the server-side AI proxy is operational and report active configured models
 */
export async function checkServerAIStatus(): Promise<AIStatus> {
  const endpoints = ['/api/ai/status', '/.netlify/functions/ai-chat'];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(4000)
      });

      if (res.ok) {
        const data = await res.json();
        return {
          metaConfigured: Boolean(data.metaConfigured),
          geminiConfigured: Boolean(data.geminiConfigured),
          activePrimaryProvider: data.activePrimaryProvider || 'Meta AI (Meta Llama)',
          defaultModel: data.defaultModel || 'meta-llama/Llama-3.3-70B-Instruct',
          isServerReachable: true,
          version: data.version || '4.0.0-meta-ai'
        };
      }
    } catch {
      // Continue checking next endpoint
    }
  }

  return {
    metaConfigured: false,
    geminiConfigured: false,
    activePrimaryProvider: 'Offline Public Health Base',
    defaultModel: 'zamfara-offline-v4',
    isServerReachable: false,
    version: '4.0.0-client-offline'
  };
}

/**
 * Secure Health Query Dispatcher:
 * Queries are proxied strictly through server-side endpoints (/api/ai/chat or Netlify Functions).
 * Secrets never touch the client browser.
 * In case of complete network outage or unconfigured keys, gracefully serves grounded public health clinical guidance.
 */
export async function sendAIHealthQuery(
  prompt: string,
  history: AIMessage[] = [],
  language: string = 'en',
  providerPreference: 'auto' | 'meta' | 'gemini' | 'local' = 'auto'
): Promise<AIResponse> {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) {
    return {
      reply: language === 'ha' ? 'Da fatan za a rubuta tambayarku ta lafiya.' : 'Please enter your health question.',
      suggestions: getFallbackSuggestions('', language),
      provider: 'local',
      providerName: 'Offline Public Health Base',
      model: 'zamfara-offline-v4',
      isLive: false
    };
  }

  // 1. Attempt Secure Server-Side Proxy (Express or Netlify Serverless Function)
  if (providerPreference !== 'local') {
    try {
      const serverResponse = await callServerAIAssistant(cleanPrompt, history, language, providerPreference);
      if (serverResponse) {
        return serverResponse;
      }
    } catch (err: any) {
      console.warn('Server-side AI route not reachable, switching to grounded clinical fallback:', err?.message || err);
    }
  }

  // 2. Grounded Local Knowledge Engine (100% Offline, Zero Key Required, Continuous Uptime)
  const localRes = await localProvider.generateResponse(cleanPrompt, history, language);
  return localRes;
}

/**
 * Helper to call server `/api/ai/chat` endpoint with automatic Netlify function fallback
 */
async function callServerAIAssistant(
  prompt: string,
  history: AIMessage[],
  language: string,
  providerPreference: string
): Promise<AIResponse | null> {
  const endpoints = ['/api/ai/chat', '/.netlify/functions/ai-chat'];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          history: history.slice(-10).map(m => ({ role: m.role, content: m.content })),
          language,
          provider: providerPreference
        }),
        signal: AbortSignal.timeout(45000)
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.reply) {
          const parsed = parseAIOutput(data.reply, prompt, language);
          return {
            reply: parsed.reply,
            suggestions: data.suggestions && data.suggestions.length > 0 ? data.suggestions.slice(0, 3) : parsed.suggestions,
            provider: data.provider || 'meta',
            providerName: data.providerName || (data.provider === 'gemini' ? 'Google Gemini' : data.provider === 'local' ? 'Offline Knowledge Base' : 'Meta AI (Meta Llama)'),
            model: data.model || 'meta-llama/Llama-3.3-70B-Instruct',
            isLive: data.isLive !== false
          };
        }
      } else if (endpoint === '/api/ai/chat') {
        const errBody = await res.text().catch(() => '');
        console.error(`[AI Client Error] ${endpoint} returned HTTP ${res.status}:`, errBody.slice(0, 300));
        if (res.status !== 404) {
          return null;
        }
      }
    } catch (err: any) {
      if (endpoint === '/api/ai/chat') {
        console.error(`[AI Client Error] Failed to reach ${endpoint}:`, err?.message || err);
        return null;
      }
    }
  }

  return null;
}

// -------------------------------------------------------------
// LOCAL STORAGE & CHAT SESSION PERSISTENCE
// -------------------------------------------------------------

export function getStoredChatSessions(): AIChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error reading chat sessions:', e);
    return [];
  }
}

export function saveChatSessions(sessions: AIChatSession[]): void {
  try {
    localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Error saving chat sessions:', e);
  }
}

export function getActiveSessionId(): string | null {
  try {
    return localStorage.getItem(STORAGE_ACTIVE_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setActiveSessionId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(STORAGE_ACTIVE_SESSION_KEY, id);
    } else {
      localStorage.removeItem(STORAGE_ACTIVE_SESSION_KEY);
    }
  } catch {}
}

export function getPreferredProvider(): 'auto' | 'meta' | 'gemini' | 'local' {
  try {
    const saved = localStorage.getItem(STORAGE_PREFERRED_PROVIDER_KEY);
    if (saved === 'meta' || saved === 'gemini' || saved === 'local' || saved === 'auto') {
      return saved;
    }
  } catch {}
  return 'auto';
}

export function setPreferredProvider(provider: 'auto' | 'meta' | 'gemini' | 'local'): void {
  try {
    localStorage.setItem(STORAGE_PREFERRED_PROVIDER_KEY, provider);
  } catch {}
}

export function createNewChatSession(initialPrompt?: string, language: string = 'en'): AIChatSession {
  const newSession: AIChatSession = {
    id: `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title: initialPrompt 
      ? (initialPrompt.length > 32 ? `${initialPrompt.substring(0, 32)}...` : initialPrompt)
      : (language === 'ha' ? 'Sabuwar Tattaunawa' : 'New Health Consultation'),
    timestamp: new Date().toISOString(),
    messages: []
  };

  const currentSessions = getStoredChatSessions();
  saveChatSessions([newSession, ...currentSessions]);
  setActiveSessionId(newSession.id);
  return newSession;
}

export function deleteChatSession(sessionId: string): AIChatSession[] {
  const current = getStoredChatSessions().filter(s => s.id !== sessionId);
  saveChatSessions(current);
  if (getActiveSessionId() === sessionId) {
    setActiveSessionId(current.length > 0 ? current[0].id : null);
  }
  return current;
}

export function exportSessionAsTranscript(session: AIChatSession): string {
  const dateStr = new Date(session.timestamp).toLocaleString();
  let transcript = `# HealthyLife Zamfara - AI Consultation Transcript\n`;
  transcript += `Generated: ${dateStr}\n`;
  transcript += `Technology: Genuine Meta AI Integration (Meta Llama Models)\n`;
  transcript += `Session Title: ${session.title}\n`;
  transcript += `--------------------------------------------------\n\n`;

  for (const msg of session.messages) {
    const roleLabel = msg.role === 'user' ? '👤 Resident' : '🤖 HealthyLife AI';
    const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const providerBadge = msg.provider ? ` [Provider: ${msg.provider} (${msg.model || 'Standard'})]` : '';
    transcript += `### ${roleLabel} (${time})${providerBadge}\n\n`;
    transcript += `${msg.content}\n\n`;
    transcript += `---\n\n`;
  }

  transcript += `\n*Disclaimer: This information is for education only and is not a substitute for professional medical care.*\n`;
  transcript += `*HealthyLife Zamfara • Meta AI Academy Nigeria 2026 Initiative*\n`;

  return transcript;
}
