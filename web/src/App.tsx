import * as React from "react";
import {
  Plus,
  PanelLeft,
  Settings2,
  Send,
  Square,
  Shield,
  EyeOff,
  Trash2,
  Sun,
  Moon,
  Copy,
  CheckCheck,
  RotateCcw,
  Paperclip,
  X,
  FileText,
} from "lucide-react";
import { MessageParts, type ChatcnMessage, type ChatcnPart } from "@/components/ui/message-parts";
import { Markdown } from "@/components/ui/ai-thinking-and-tool-calls";
import { ApiSettingsModal } from "@/components/ApiSettingsModal";
import {
  loadProfiles,
  saveProfiles,
  loadActiveProfileId,
  saveActiveProfileId,
  loadThreads,
  saveThreads,
  loadSettings,
  saveSettings,
  type ApiProfile,
  type ChatThread,
  type ChatSettings,
} from "@/lib/storage";
import { streamChatCompletion } from "@/lib/api";

export default function App() {
  const [dark, setDark] = React.useState(true);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  const [profiles, setProfiles] = React.useState<ApiProfile[]>(loadProfiles);
  const [activeProfileId, setActiveProfileId] = React.useState<string>(loadActiveProfileId);
  const [settings, setSettings] = React.useState<ChatSettings>(loadSettings);

  const [threads, setThreads] = React.useState<ChatThread[]>(loadThreads);
  const [activeThreadId, setActiveThreadId] = React.useState<string | null>(
    () => loadThreads()[0]?.id ?? null
  );
  const [incognito, setIncognito] = React.useState(false);
  const [incognitoMessages, setIncognitoMessages] = React.useState<ChatcnMessage[]>([]);

  const [input, setInput] = React.useState("");
  const [attachedFiles, setAttachedFiles] = React.useState<{ name: string; content: string }[]>([]);
  const [streaming, setStreaming] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const abortRef = React.useRef<AbortController | null>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const messages = incognito ? incognitoMessages : activeThread?.messages ?? [];

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streaming]);

  const updateMessages = (updater: (prev: ChatcnMessage[]) => ChatcnMessage[]) => {
    if (incognito) {
      setIncognitoMessages(updater);
      return;
    }
    setThreads((prev) => {
      let targetId = activeThreadId;
      let nextThreads = [...prev];
      if (!targetId) {
        targetId = `chat-${Date.now()}`;
        setActiveThreadId(targetId);
        nextThreads = [{ id: targetId, title: "New Chat", updatedAt: Date.now(), messages: [] }, ...nextThreads];
      }
      nextThreads = nextThreads.map((t) => {
        if (t.id !== targetId) return t;
        const nextMsgs = updater(t.messages);
        const firstUser = nextMsgs.find((m) => m.role === "user");
        const firstText =
          firstUser?.parts.find((p): p is { type: "text"; text: string } => p.type === "text")?.text ?? "New Chat";
        return {
          ...t,
          title: t.title === "New Chat" ? firstText.slice(0, 36) : t.title,
          updatedAt: Date.now(),
          messages: nextMsgs,
        };
      });
      saveThreads(nextThreads);
      return nextThreads;
    });
  };

  const handleNewChat = () => {
    if (streaming) abortRef.current?.abort();
    if (incognito) {
      setIncognitoMessages([]);
    } else {
      setActiveThreadId(null);
    }
  };

  const handleDeleteThread = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = threads.filter((t) => t.id !== id);
    setThreads(next);
    saveThreads(next);
    if (activeThreadId === id) setActiveThreadId(next[0]?.id ?? null);
  };

  const runCompletion = async (history: ChatcnMessage[]) => {
    const assistantId = `msg-${Date.now()}`;
    const placeholder: ChatcnMessage = {
      id: assistantId,
      role: "assistant",
      parts: [{ type: "text", text: "", state: "streaming" }],
    };

    updateMessages(() => [...history, placeholder]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChatCompletion({
        profile: activeProfile,
        settings,
        messages: history,
        signal: controller.signal,
        onUpdate: ({ reasoning, text, thinking }) => {
          const parts: ChatcnPart[] = [];
          if (reasoning) {
            parts.push({
              type: "reasoning",
              text: reasoning,
              state: thinking ? "streaming" : "done",
            });
          }
          if (text || !reasoning) {
            parts.push({
              type: "text",
              text,
              state: "streaming",
            });
          }
          updateMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, parts } : m)));
        },
      });
    } catch (err: unknown) {
      if ((err as Error)?.name !== "AbortError") {
        const msg = err instanceof Error ? err.message : "Failed to connect to API.";
        updateMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  parts: [
                    {
                      type: "text",
                      text: `**Connection Error:** ${msg}\n\nCheck your **API Settings** (top right) and ensure your Kaggle/Colab tunnel cell is running.`,
                      state: "done",
                    },
                  ],
                }
              : m
          )
        );
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      updateMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                parts: m.parts.map((p) =>
                  p.type === "text" || p.type === "reasoning" ? { ...p, state: "done" } : p
                ),
              }
            : m
        )
      );
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachedFiles((prev) => [
          ...prev,
          { name: file.name, content: String(reader.result ?? "") },
        ]);
      };
      reader.readAsText(file);
    });
    e.target.value = "";
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if ((!trimmed && attachedFiles.length === 0) || streaming) return;
    const fileBlock = attachedFiles
      .map((f) => `\n\n\`\`\`${f.name}\n${f.content}\n\`\`\``)
      .join("");
    const fullText = `${trimmed}${fileBlock}`.trim();
    setInput("");
    setAttachedFiles([]);
    const userMsg: ChatcnMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      parts: [{ type: "text", text: fullText, state: "done" }],
    };
    runCompletion([...messages, userMsg]);
  };

  const handleCopyMessage = (msg: ChatcnMessage) => {
    const text = msg.parts
      .filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}

      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-border bg-card md:static md:bg-card/50">
          <div className="flex items-center justify-between p-3">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium hover:bg-muted transition-colors"
            >
              <Plus className="size-3.5" />
              New Chat
            </button>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto px-2 py-1">
            {threads.length === 0 ? (
              <p className="px-3 py-4 text-xs text-muted-foreground">No saved chats yet.</p>
            ) : (
              threads.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setIncognito(false);
                    setActiveThreadId(t.id);
                  }}
                  className={`group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors ${
                    !incognito && t.id === activeThreadId
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <span className="truncate">{t.title}</span>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteThread(t.id, e)}
                    className="opacity-0 group-hover:opacity-100 hover:text-rose-500"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-border p-3 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Shield className="size-3.5 text-emerald-500" />
              <span>100% Local Storage</span>
            </div>
          </div>
        </aside>
      )}

      {/* Main Chat Area */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-border/60 px-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Toggle sidebar"
            >
              <PanelLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium hover:bg-muted"
            >
              <span className="size-2 rounded-full bg-emerald-500" />
              <span>{activeProfile.name}</span>
              <span className="text-muted-foreground font-mono">({activeProfile.model || "default"})</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIncognito((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                incognito
                  ? "bg-amber-500/15 text-amber-500"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title="Incognito mode: messages are never saved"
            >
              <EyeOff className="size-3.5" />
              <span className="hidden sm:inline">{incognito ? "Incognito On" : "Incognito"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Settings2 className="size-3.5" />
              <span className="hidden sm:inline">API</span>
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Toggle theme"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="mb-3 flex size-10 items-center justify-center rounded-xl border border-border bg-card">
                  <Shield className="size-5 text-emerald-500" />
                </div>
                <h1 className="text-lg font-semibold">Private Uncensored AI</h1>
                <p className="mt-1 max-w-md text-xs text-muted-foreground">
                  Connected directly to your Kaggle / Colab GPU tunnel or local endpoint. Nothing is logged or
                  stored on any server.
                </p>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="mt-4 rounded-lg border border-border bg-card px-3.5 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  Configure Kaggle / Colab Endpoint
                </button>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isLast = idx === messages.length - 1;
                if (msg.role === "user") {
                  const text = msg.parts
                    .filter((p): p is { type: "text"; text: string } => p.type === "text")
                    .map((p) => p.text)
                    .join("\n");
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl bg-muted px-4 py-2.5 text-[14.5px] leading-relaxed text-foreground whitespace-pre-wrap">
                        {text}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={msg.id} className="group flex flex-col gap-2">
                    <MessageParts
                      message={msg}
                      streaming={streaming && isLast}
                      renderText={(text) => <Markdown text={text} />}
                    />
                    {!(streaming && isLast) && (
                      <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          {copiedId === msg.id ? (
                            <CheckCheck className="size-3 text-emerald-500" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                          Copy
                        </button>
                        {isLast && (
                          <button
                            type="button"
                            onClick={() => runCompletion(messages.slice(0, -1))}
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <RotateCcw className="size-3" />
                            Regenerate
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Composer */}
        <div className="shrink-0 border-t border-border/60 bg-background px-4 py-3">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-2">
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {attachedFiles.map((f, i) => (
                  <span
                    key={`${f.name}-${i}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs text-foreground"
                  >
                    <FileText className="size-3 text-muted-foreground" />
                    <span className="max-w-40 truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachedFiles((prev) => prev.filter((_, idx) => idx !== i))}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-xs">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex size-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
                title="Upload files"
              >
                <Paperclip className="size-4" />
              </button>
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={incognito ? "Ask anything (Incognito — not saved)..." : "Ask anything..."}
                className="max-h-40 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-foreground text-background hover:opacity-90"
                  title="Stop generating"
                >
                  <Square className="size-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim() && attachedFiles.length === 0}
                  className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-foreground text-background hover:opacity-90 disabled:opacity-30"
                  title="Send message"
                >
                  <Send className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <ApiSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSaveProfiles={(nextProfiles, nextId) => {
          setProfiles(nextProfiles);
          setActiveProfileId(nextId);
          saveProfiles(nextProfiles);
          saveActiveProfileId(nextId);
        }}
        settings={settings}
        onSaveSettings={(nextSettings) => {
          setSettings(nextSettings);
          saveSettings(nextSettings);
        }}
      />
    </div>
  );
}
