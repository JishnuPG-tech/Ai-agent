"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-message-parts")) {
  const style = document.createElement("style")
  style.id = "chatcn-message-parts"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

type ChatcnTextState = "streaming" | "done"
type ChatcnTextPart = { type: "text"; text: string; state?: ChatcnTextState }
type ChatcnReasoningPart = { type: "reasoning"; text: string; id?: string; state?: ChatcnTextState }
type ToolState = "input-streaming" | "input-available" | "approval-requested" | "approval-responded" | "output-available" | "output-error" | "output-denied"

interface ChatcnApproval {
  id: string
  approved?: boolean
  reason?: string
  requestReason?: string
}

type ChatcnToolPart = {
  type: `tool-${string}` | "dynamic-tool"
  toolCallId: string
  toolName?: string
  state: ToolState
  title?: string
  input?: unknown
  rawInput?: unknown
  output?: unknown
  errorText?: string
  approval?: ChatcnApproval
  providerExecuted?: boolean
  preliminary?: boolean
}

type ChatcnSourceUrlPart = { type: "source-url"; sourceId: string; url: string; title?: string }
type ChatcnSourceDocumentPart = { type: "source-document"; sourceId: string; mediaType: string; title: string; filename?: string }
type ChatcnFilePart = { type: "file"; mediaType: string; url: string; filename?: string }
type ChatcnDataPart<D = unknown> = { type: `data-${string}`; id?: string; data: D }
type ChatcnStepStartPart = { type: "step-start" }

type ChatcnKnownPart =
  | ChatcnTextPart
  | ChatcnReasoningPart
  | ChatcnToolPart
  | ChatcnSourceUrlPart
  | ChatcnSourceDocumentPart
  | ChatcnFilePart
  | ChatcnDataPart
  | ChatcnStepStartPart

type ChatcnUnknownPart = { type: string; [key: string]: unknown }
export type ChatcnPart = ChatcnKnownPart | ChatcnUnknownPart

export interface ChatcnMessage<P extends ChatcnPart = ChatcnPart> {
  id: string
  role: "system" | "user" | "assistant"
  parts: P[]
  metadata?: unknown
}

export interface TextRenderContext {
  part: ChatcnTextPart
  streaming: boolean
}

type ChatcnSourcePart = ChatcnSourceUrlPart | ChatcnSourceDocumentPart

export interface MessagePartComponents {
  reasoning: React.ComponentType<{ part: ChatcnReasoningPart; streaming: boolean }>
  tool: React.ComponentType<{ part: ChatcnToolPart; stopped: boolean }>
  sources: React.ComponentType<{ parts: ChatcnSourcePart[] }>
  file: React.ComponentType<{ part: ChatcnFilePart }>
  fallback: React.ComponentType<{ part: ChatcnPart }>
  [dataType: `data-${string}`]: React.ComponentType<{ part: ChatcnPart }>
}

type ToolDisplayState = ToolState | "cancelled"
interface ToolCallApprovalRequest { id: string; reason?: React.ReactNode }
type ApprovalScope = "once" | "always"

interface ToolCallProps extends Omit<React.ComponentProps<"div">, "title"> {
  name: string
  title?: React.ReactNode
  detail?: React.ReactNode
  icon?: React.ReactNode
  state: ToolDisplayState
  input?: unknown
  inputText?: string
  output?: unknown
  outputCopyValue?: string
  meta?: React.ReactNode
  approvalTarget?: string
  statusLabel?: React.ReactNode
  errorText?: React.ReactNode
  approval?: ToolCallApprovalRequest
  decision?: { approved: boolean; scope?: ApprovalScope; reason?: string }
  onApprove?: (approvalId: string, scope: ApprovalScope) => void
  onDeny?: (approvalId: string, reason?: string) => void
  onRetry?: () => void
  durationMs?: number
  startedAt?: number
  variant?: "card" | "inline"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface MessagePartsProps extends Omit<React.ComponentProps<"div">, "children"> {
  message: ChatcnMessage
  streaming?: boolean
  stopped?: boolean
  renderText?: (text: string, context: TextRenderContext) => React.ReactNode
  components?: Partial<MessagePartComponents>
  toolProps?: (part: ChatcnToolPart) => Partial<ToolCallProps>
  toolVariant?: ToolCallProps["variant"]
  thinkingLabel?: string
}

type Segment =
  | { kind: "part"; part: ChatcnPart; index: number }
  | { kind: "tools"; parts: ChatcnToolPart[]; index: number }
  | { kind: "sources"; parts: ChatcnSourcePart[]; index: number }

function isToolPart(part: { type: string }): part is ChatcnToolPart {
  return part.type === "dynamic-tool" || part.type.startsWith("tool-")
}

const isSource = (part: ChatcnPart): part is ChatcnSourcePart =>
  part.type === "source-url" || part.type === "source-document"

function segment(parts: ChatcnPart[]): Segment[] {
  const out: Segment[] = []
  parts.forEach((part, index) => {
    const last = out.at(-1)
    if (isToolPart(part)) {
      if (last?.kind === "tools") last.parts.push(part)
      else out.push({ kind: "tools", parts: [part], index })
    } else if (isSource(part)) {
      if (last?.kind === "sources") last.parts.push(part)
      else out.push({ kind: "sources", parts: [part], index })
    } else if (part.type !== "step-start") {
      out.push({ kind: "part", part, index })
    }
  })
  return out
}

function DefaultFallback({ part }: { part: ChatcnPart }) {
  return (
    <p data-slot="message-part-fallback" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-mono">
      Unsupported part: {part.type}
    </p>
  )
}

function ShimmerText({ active = true, className, ...props }: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

const NBSP = "\u00a0"

interface IconProps extends SVGAttributes<SVGSVGElement> {
  size?: number | string
  strokeWidth?: number | string
  absoluteStrokeWidth?: boolean
  color?: string
  title?: string
}

type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"
type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")

function createIcon(name: string, iconNode: IconNode): Icon {
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    { size = 24, strokeWidth = 1.5, absoluteStrokeWidth = false, color = "currentColor", title, className, children, ...rest },
    ref,
  ) {
    const stroke = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size)) : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className ? `chatcn-icon chatcn-icon-${name} ${className}` : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const ChevronRightIcon: Icon = createIcon("chevron-right", [["path", { d: "m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6" }]])
const GlobeIcon: Icon = createIcon("globe", [
  ["path", { d: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0" }],
  ["path", { d: "M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0" }],
  ["path", { d: "M3 12h2.25" }],
  ["path", { d: "M10.75 12h2.5" }],
  ["path", { d: "M18.75 12H21" }],
])
const FileIcon: Icon = createIcon("file", [
  ["path", { d: "M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5" }],
  ["path", { d: "M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5" }],
])

function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  status?: "streaming" | "waiting" | "done"
  activity?: unknown
  idleMs?: number
}) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"
  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)
  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking && "animate-pulse",
        className,
      )}
      {...props}
    />
  )
}

function DefaultReasoning({ part, streaming }: { part: ChatcnReasoningPart; streaming: boolean }) {
  const startedAt = React.useRef<number | null>(streaming ? Date.now() : null)
  const [seconds, setSeconds] = React.useState<number>()
  React.useEffect(() => {
    if (streaming && startedAt.current === null) startedAt.current = Date.now()
    if (!streaming && startedAt.current !== null && seconds === undefined) {
      setSeconds(Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)))
    }
  }, [streaming, seconds])

  const label = streaming ? (
    <ShimmerText>Thinking</ShimmerText>
  ) : (
    <span>{seconds ? `Thought for ${seconds}${NBSP}s` : "Thought"}</span>
  )

  return (
    <Collapsible.Root data-slot="message-reasoning" className="flex flex-col">
      <Collapsible.Trigger
        className={cn(
          "chatcn-focus group/reasoning rounded-(--chatcn-radius-sm) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-subtle) -ms-1 inline-flex h-7 w-fit items-center gap-1 px-1",
          "hover:text-(color:--chatcn-fg) transition-colors duration-150",
        )}
      >
        {label}
        <ChevronRightIcon
          aria-hidden="true"
          className={cn(
            "ease-(--chatcn-ease-out) size-3.5 transition-transform duration-200 motion-reduce:transition-none",
            "group-data-[panel-open]/reasoning:rotate-90 rtl:-scale-x-100",
          )}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel
        className={cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
          "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
        )}
      >
        <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) border-(color:--chatcn-border) mt-1 mb-1 border-s ps-3.5 whitespace-pre-wrap">
          {part.text}
          {streaming ? <StreamingCaret activity={part.text} /> : null}
        </p>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

function hostOf(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, "") } catch { return url }
}

function DefaultSources({ parts }: { parts: ChatcnSourcePart[] }) {
  return (
    <div data-slot="message-sources" className="flex flex-wrap items-center gap-1.5">
      {parts.map((part) =>
        part.type === "source-url" ? (
          <a
            key={part.sourceId}
            href={part.url}
            target="_blank"
            rel="noreferrer"
            title={part.url}
            className="chatcn-focus text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-fill) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) inline-flex h-6 max-w-56 items-center gap-1.5 rounded-full px-2 transition-colors duration-150 [&_svg]:size-3 [&_svg]:shrink-0"
          >
            <GlobeIcon aria-hidden="true" />
            <span className="truncate">{part.title ?? hostOf(part.url)}</span>
          </a>
        ) : (
          <span
            key={part.sourceId}
            className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-fill) inline-flex h-6 max-w-56 items-center gap-1.5 rounded-full px-2 [&_svg]:size-3 [&_svg]:shrink-0"
          >
            <FileIcon aria-hidden="true" />
            <span className="truncate">{part.title}</span>
          </span>
        ),
      )}
    </div>
  )
}

function DefaultFile({ part }: { part: ChatcnFilePart }) {
  if (part.mediaType.startsWith("image/")) {
    return (
      <img
        src={part.url}
        alt={part.filename ?? ""}
        className="rounded-(--chatcn-radius-lg) shadow-(--chatcn-shadow-border) max-h-60 w-auto max-w-full object-contain"
      />
    )
  }
  return (
    <span
      data-slot="message-file"
      className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) inline-flex h-8 w-fit max-w-full items-center gap-2 px-2.5 [&_svg]:size-4 [&_svg]:shrink-0"
    >
      <FileIcon aria-hidden="true" />
      <span className="truncate">{part.filename ?? part.mediaType}</span>
    </span>
  )
}

function PlainText({ text, streaming }: { text: string; streaming: boolean }) {
  const paragraphs = text.replace(/\s+$/, "").split(/\n{2,}/)
  return (
    <div data-slot="message-text" className="flex flex-col gap-4">
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="whitespace-pre-wrap">
          {paragraph}
          {streaming && i === paragraphs.length - 1 ? <StreamingCaret activity={text} /> : null}
        </p>
      ))}
    </div>
  )
}

function isDataPart(part: { type: string }): part is ChatcnDataPart {
  return part.type.startsWith("data-")
}

function isTerminalToolState(state: ToolDisplayState): boolean {
  return state === "output-available" || state === "output-error" || state === "output-denied" || state === "cancelled"
}

function isBusy(part: ChatcnPart | undefined) {
  if (!part) return false
  if (part.type === "text" || part.type === "reasoning") return part.state === "streaming"
  if (isToolPart(part)) return !isTerminalToolState(part.state)
  return false
}

class PartBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function useDelayedPresence(active: boolean, delay = 300, minDuration = 400) {
  const [shown, setShown] = React.useState(false)
  const shownAt = React.useRef(0)
  React.useEffect(() => {
    if (active && !shown) {
      const id = window.setTimeout(() => { shownAt.current = Date.now(); setShown(true) }, delay)
      return () => window.clearTimeout(id)
    }
    if (!active && shown) {
      const left = minDuration - (Date.now() - shownAt.current)
      if (left <= 0) { setShown(false); return }
      const id = window.setTimeout(() => setShown(false), left)
      return () => window.clearTimeout(id)
    }
  }, [active, shown, delay, minDuration])
  return shown
}

function ThinkingIndicator({ active = true, label = "Thinking", className, ...props }: Omit<React.ComponentProps<"div">, "children"> & { active?: boolean; label?: string }) {
  const shown = useDelayedPresence(active, 300, 400)
  return (
    <div
      role="status"
      data-slot="thinking-indicator"
      className={cn(shown ? "text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex h-6 items-center gap-2" : "sr-only", className)}
      {...props}
    >
      {shown ? <ShimmerText>{label}</ShimmerText> : null}
    </div>
  )
}

export function MessageParts({
  message,
  streaming = false,
  stopped = false,
  renderText,
  components = {},
  thinkingLabel,
  className,
  ...props
}: MessagePartsProps) {
  const parts = message.parts
  const segments = React.useMemo(() => segment(parts), [parts])
  const lastIndex = parts.length - 1
  const [everStreamed, setEverStreamed] = React.useState(streaming)
  if (streaming && !everStreamed) setEverStreamed(true)

  const Fallback = components.fallback ?? DefaultFallback
  const Reasoning = components.reasoning ?? DefaultReasoning
  const Sources = components.sources ?? DefaultSources
  const File = components.file ?? DefaultFile

  const renderPart = (part: ChatcnPart, index: number): React.ReactNode => {
    const live = streaming && index === lastIndex
    switch (part.type) {
      case "text": {
        const text = part as ChatcnTextPart
        const writing = live && text.state === "streaming"
        if (!text.text && !writing) return null
        return renderText ? renderText(text.text, { part: text, streaming: writing }) : <PlainText text={text.text} streaming={writing} />
      }
      case "reasoning": {
        const reasoning = part as ChatcnReasoningPart
        return <Reasoning part={reasoning} streaming={reasoning.state === "streaming" && !stopped} />
      }
      case "file":
        return <File part={part as ChatcnFilePart} />
      default: {
        if (isDataPart(part)) {
          const Data = components[part.type as `data-${string}`]
          return Data ? <Data part={part} /> : null
        }
        return <Fallback part={part} />
      }
    }
  }

  const last = parts[lastIndex]
  const waiting = streaming && !stopped && !isBusy(last)
  const handoff = last?.type === "reasoning" && (last as ChatcnReasoningPart).state === "streaming"

  return (
    <div data-slot="message-parts" className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
      {segments.map((seg) => {
        const fallback = <Fallback part={seg.kind === "part" ? seg.part : { type: seg.kind }} />
        if (seg.kind === "sources") {
          return (
            <PartBoundary key={`sources-${seg.index}`} fallback={fallback}>
              <Sources parts={seg.parts} />
            </PartBoundary>
          )
        }
        if (seg.kind === "tools") return null
        const node = renderPart(seg.part, seg.index)
        if (node === null) return null
        return (
          <PartBoundary key={`${seg.part.type}-${seg.index}`} fallback={fallback}>
            {node}
          </PartBoundary>
        )
      })}
      {everStreamed && !handoff ? <ThinkingIndicator active={waiting} label={thinkingLabel} /> : null}
    </div>
  )
}

export default MessageParts
