import type { ChatcnMessage } from "@/components/ui/message-parts";
import type { ApiProfile, ChatSettings } from "./storage";

export async function fetchModels(baseUrl: string, apiKey: string): Promise<string[]> {
  const url = `${baseUrl.replace(/\/+$/, "")}/models`;
  const res = await fetch(url, {
    headers: {
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }
  const data = await res.json();
  if (Array.isArray(data?.data)) {
    return data.data.map((m: { id: string }) => m.id);
  }
  return [];
}

/**
 * Splits <think>...</think> reasoning blocks from standard text during streaming.
 */
export function parseThinkTags(raw: string): { reasoning: string; text: string; thinking: boolean } {
  const openIdx = raw.indexOf("<think>");
  if (openIdx === -1) {
    return { reasoning: "", text: raw, thinking: false };
  }
  const closeIdx = raw.indexOf("</think>", openIdx + 7);
  if (closeIdx === -1) {
    return {
      reasoning: raw.slice(openIdx + 7).trimStart(),
      text: raw.slice(0, openIdx).trim(),
      thinking: true,
    };
  }
  const reasoning = raw.slice(openIdx + 7, closeIdx).trim();
  const text = (raw.slice(0, openIdx) + raw.slice(closeIdx + 8)).trimStart();
  return { reasoning, text, thinking: false };
}

export async function streamChatCompletion(params: {
  profile: ApiProfile;
  settings: ChatSettings;
  messages: ChatcnMessage[];
  signal: AbortSignal;
  onUpdate: (update: { reasoning: string; text: string; thinking: boolean }) => void;
}) {
  const { profile, settings, messages, signal, onUpdate } = params;
  const url = `${profile.baseUrl.replace(/\/+$/, "")}/chat/completions`;

  const apiMessages = [
    ...(settings.systemPrompt.trim()
      ? [{ role: "system", content: settings.systemPrompt.trim() }]
      : []),
    ...messages.map((m) => ({
      role: m.role,
      content: m.parts
        .filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join("\n"),
    })),
  ];

  const res = await fetch(url, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      ...(profile.apiKey ? { Authorization: `Bearer ${profile.apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: profile.model || "default",
      messages: apiMessages,
      temperature: settings.temperature,
      max_tokens: settings.maxTokens,
      stream: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`API Error (${res.status}): ${errText}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response stream available.");

  const decoder = new TextDecoder();
  let buffer = "";
  let fullRaw = "";
  let reasoningAccum = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const json = JSON.parse(payload);
        const delta = json.choices?.[0]?.delta;
        if (!delta) continue;
        if (typeof delta.reasoning_content === "string") {
          reasoningAccum += delta.reasoning_content;
        }
        if (typeof delta.content === "string") {
          fullRaw += delta.content;
        }
        const parsed = parseThinkTags(fullRaw);
        onUpdate({
          reasoning: reasoningAccum || parsed.reasoning,
          text: parsed.text,
          thinking: parsed.thinking && !delta.content?.includes("</think>"),
        });
      } catch {
        // Ignore partial SSE JSON chunks
      }
    }
  }
}
