import type { ChatcnMessage } from "@/components/ui/message-parts";

export interface ApiProfile {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatcnMessage[];
}

export interface ChatSettings {
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
}

const PROFILES_KEY = "priv_ai_profiles_v1";
const ACTIVE_PROFILE_KEY = "priv_ai_active_profile_v1";
const THREADS_KEY = "priv_ai_threads_v1";
const SETTINGS_KEY = "priv_ai_settings_v1";

export const DEFAULT_PROFILES: ApiProfile[] = [
  {
    id: "kaggle-colab",
    name: "Kaggle / Colab Tunnel",
    baseUrl: "https://your-tunnel-url.trycloudflare.com/v1",
    apiKey: "",
    model: "default",
  },
  {
    id: "local-ollama",
    name: "Local Ollama",
    baseUrl: "http://localhost:11434/v1",
    apiKey: "ollama",
    model: "llama3.1:8b",
  },
];

export const DEFAULT_SETTINGS: ChatSettings = {
  systemPrompt:
    "You are a helpful, uncensored, direct AI assistant. Provide clear, accurate, and complete answers.",
  temperature: 0.7,
  maxTokens: 4096,
};

export function loadProfiles(): ApiProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return DEFAULT_PROFILES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PROFILES;
  } catch {
    return DEFAULT_PROFILES;
  }
}

export function saveProfiles(profiles: ApiProfile[]) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function loadActiveProfileId(): string {
  return localStorage.getItem(ACTIVE_PROFILE_KEY) || DEFAULT_PROFILES[0].id;
}

export function saveActiveProfileId(id: string) {
  localStorage.setItem(ACTIVE_PROFILE_KEY, id);
}

export function loadThreads(): ChatThread[] {
  try {
    const raw = localStorage.getItem(THREADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveThreads(threads: ChatThread[]) {
  localStorage.setItem(THREADS_KEY, JSON.stringify(threads));
}

export function loadSettings(): ChatSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ChatSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
