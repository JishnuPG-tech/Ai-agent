import * as React from "react";
import { X, CheckCircle2, AlertCircle, RefreshCw, ShieldCheck, Plus, Trash2 } from "lucide-react";
import type { ApiProfile, ChatSettings } from "@/lib/storage";
import { fetchModels } from "@/lib/api";

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  profiles: ApiProfile[];
  activeProfileId: string;
  onSaveProfiles: (profiles: ApiProfile[], activeId: string) => void;
  settings: ChatSettings;
  onSaveSettings: (settings: ChatSettings) => void;
}

export function ApiSettingsModal({
  open,
  onClose,
  profiles,
  activeProfileId,
  onSaveProfiles,
  settings,
  onSaveSettings,
}: ApiSettingsModalProps) {
  const [draftProfiles, setDraftProfiles] = React.useState<ApiProfile[]>(profiles);
  const [selectedId, setSelectedId] = React.useState<string>(activeProfileId);
  const [draftSettings, setDraftSettings] = React.useState<ChatSettings>(settings);
  const [testing, setTesting] = React.useState(false);
  const [testResult, setTestResult] = React.useState<{ ok: boolean; msg: string } | null>(null);
  const [availableModels, setAvailableModels] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (open) {
      setDraftProfiles(profiles);
      setSelectedId(activeProfileId);
      setDraftSettings(settings);
      setTestResult(null);
      setAvailableModels([]);
    }
  }, [open, profiles, activeProfileId, settings]);

  if (!open) return null;

  const active = draftProfiles.find((p) => p.id === selectedId) ?? draftProfiles[0];

  const updateActive = (patch: Partial<ApiProfile>) => {
    setDraftProfiles((prev) => prev.map((p) => (p.id === active.id ? { ...p, ...patch } : p)));
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const models = await fetchModels(active.baseUrl, active.apiKey);
      setAvailableModels(models);
      if (models.length > 0 && (!active.model || active.model === "default")) {
        updateActive({ model: models[0] });
      }
      setTestResult({
        ok: true,
        msg: models.length > 0 ? `Connected! Found ${models.length} model(s).` : "Connected!",
      });
    } catch (err: unknown) {
      setTestResult({
        ok: false,
        msg: err instanceof Error ? err.message : "Connection failed",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleAddProfile = () => {
    const id = `custom-${Date.now()}`;
    const newProfile: ApiProfile = {
      id,
      name: "Custom Endpoint",
      baseUrl: "https://api.openai.com/v1",
      apiKey: "",
      model: "gpt-4o-mini",
    };
    setDraftProfiles((prev) => [...prev, newProfile]);
    setSelectedId(id);
  };

  const handleDeleteProfile = (id: string) => {
    if (draftProfiles.length <= 1) return;
    const next = draftProfiles.filter((p) => p.id !== id);
    setDraftProfiles(next);
    if (selectedId === id) setSelectedId(next[0].id);
  };

  const handleSave = () => {
    onSaveProfiles(draftProfiles, selectedId);
    onSaveSettings(draftSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-500" />
            <h2 className="text-sm font-semibold">API Connections & Privacy</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 text-xs text-muted-foreground">
            <strong className="font-medium text-foreground">Zero-Leakage Guarantee:</strong> All API keys,
            endpoints, and chat histories stay strictly in your browser&apos;s local storage. Requests go
            directly from your browser to your Kaggle/Colab tunnel.
          </div>

          {/* Profile selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">Connection Profile</label>
              <button
                type="button"
                onClick={handleAddProfile}
                className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
              >
                <Plus className="size-3" /> Add Profile
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {draftProfiles.map((p) => (
                <div
                  key={p.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    p.id === active.id
                      ? "border-foreground bg-foreground text-background font-medium"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <button type="button" onClick={() => setSelectedId(p.id)}>
                    {p.name}
                  </button>
                  {draftProfiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteProfile(p.id)}
                      className="opacity-60 hover:opacity-100"
                      title="Delete profile"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Active profile fields */}
          <div className="space-y-3 rounded-xl border border-border bg-background/50 p-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Profile Name</label>
              <input
                value={active.name}
                onChange={(e) => updateActive({ name: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Endpoint Base URL (e.g. Cloudflare Tunnel `/v1`)
              </label>
              <input
                value={active.baseUrl}
                onChange={(e) => updateActive({ baseUrl: e.target.value })}
                placeholder="https://xxxx.trycloudflare.com/v1"
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs outline-none focus:border-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Bearer API Key</label>
              <input
                type="password"
                value={active.apiKey}
                onChange={(e) => updateActive({ apiKey: e.target.value })}
                placeholder="sk-priv-..."
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs outline-none focus:border-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Model ID</label>
              {availableModels.length > 0 ? (
                <select
                  value={active.model}
                  onChange={(e) => updateActive({ model: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs outline-none focus:border-foreground"
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={active.model}
                  onChange={(e) => updateActive({ model: e.target.value })}
                  placeholder="default"
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs outline-none focus:border-foreground"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleTest}
                disabled={testing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50"
              >
                <RefreshCw className={`size-3.5 ${testing ? "animate-spin" : ""}`} />
                Test Connection
              </button>
              {testResult && (
                <span
                  className={`inline-flex items-center gap-1 text-xs ${
                    testResult.ok ? "text-emerald-500" : "text-rose-500"
                  }`}
                >
                  {testResult.ok ? <CheckCircle2 className="size-3.5" /> : <AlertCircle className="size-3.5" />}
                  {testResult.msg}
                </span>
              )}
            </div>
          </div>

          {/* System Prompt & Parameters */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">System Prompt</label>
              <textarea
                rows={3}
                value={draftSettings.systemPrompt}
                onChange={(e) => setDraftSettings({ ...draftSettings, systemPrompt: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Temperature ({draftSettings.temperature})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={draftSettings.temperature}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, temperature: parseFloat(e.target.value) })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Max Tokens</label>
                <input
                  type="number"
                  value={draftSettings.maxTokens}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, maxTokens: parseInt(e.target.value, 10) || 4096 })
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-1 text-xs outline-none focus:border-foreground"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-foreground px-4 py-1.5 text-xs font-medium text-background hover:opacity-90"
          >
            Save & Connect
          </button>
        </div>
      </div>
    </div>
  );
}
