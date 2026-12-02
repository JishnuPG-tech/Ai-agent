"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Copy, CheckCheck, Download, Wand2 } from "lucide-react";

const OUTPUT_LINE_HEIGHT = 18;

const LANG_EXT: Record<string, string> = {
  python: "py",
  py: "py",
  javascript: "js",
  js: "js",
  typescript: "ts",
  ts: "ts",
  tsx: "tsx",
  jsx: "jsx",
  html: "html",
  css: "css",
  json: "json",
  bash: "sh",
  sh: "sh",
  sql: "sql",
  rust: "rs",
  go: "go",
  markdown: "md",
  md: "md",
};

function inferFilename(lang: string | undefined, code: string): string {
  if (lang && lang.includes(".")) return lang.split(/[:\s]/).pop() || "file.txt";
  const firstLine = code.split("\n")[0]?.trim() ?? "";
  const match = firstLine.match(/^(?:\/\/|#|<!--)\s*([a-zA-Z0-9_.-]+\.[a-zA-Z0-9]+)/);
  if (match) return match[1];
  const ext = (lang && LANG_EXT[lang.toLowerCase()]) || "txt";
  return ext === "html" ? "index.html" : ext === "py" ? "main.py" : `code.${ext}`;
}

function formatCode(code: string, lang?: string): string {
  if (lang?.toLowerCase() === "json") {
    try {
      return JSON.stringify(JSON.parse(code), null, 2);
    } catch {
      return code;
    }
  }
  return code
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .trim();
}

const TOKEN_RE =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|of|in|while|do|break|continue|new|class|extends|implements|interface|type|enum|import|export|from|as|default|async|await|try|catch|finally|throw|switch|case|typeof|instanceof|void|delete|public|private|protected|readonly|static|get|set|super|this|null|undefined|true|false|fn|struct|impl|pub|use|mut|match|def|self|None|Some|Ok|Err)\b|(\b\d+(?:\.\d+)?\b)|(\b[A-Z][A-Za-z0-9_]*\b)|([a-zA-Z_$][\w$]*(?=\s*\())/gm;

const TOKEN_CLS: Record<number, string> = {
  1: "italic text-muted-foreground/50",
  2: "text-emerald-600 dark:text-emerald-400",
  3: "text-violet-600 dark:text-violet-400",
  4: "text-amber-600 dark:text-amber-400",
  5: "text-sky-600 dark:text-sky-300",
  6: "text-blue-600 dark:text-blue-400",
};

export function highlightCode(code: string): React.ReactNode {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code)) !== null) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const group = m.slice(1).findIndex((g) => g !== undefined) + 1;
    out.push(
      <span key={key++} className={TOKEN_CLS[group]}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) TOKEN_RE.lastIndex++;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeBlock({
  code,
  lineStart = 1,
  lang,
  className,
}: {
  code: string;
  lineStart?: number;
  lang?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const [formatted, setFormatted] = React.useState<string | null>(null);
  const displayCode = formatted ?? code;
  const filename = inferFilename(lang, displayCode);
  const lines = displayCode.replace(/\n+$/, "").split("\n");

  const handleDownload = () => {
    const blob = new Blob([displayCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn("overflow-hidden rounded-lg border border-border/70 bg-card font-mono text-[12px] select-text", className)}>
      <div className="flex items-center justify-between border-b border-border/50 bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
        <span className="truncate font-medium">{filename}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFormatted(formatCode(displayCode, lang))}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground transition-colors"
            title="Format code"
          >
            <Wand2 className="size-3" />
            <span>Format</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground transition-colors"
            title={`Download ${filename}`}
          >
            <Download className="size-3" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(displayCode);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground transition-colors"
          >
            {copied ? <CheckCheck className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
      <div className="max-h-[400px] overflow-auto py-2" style={{ lineHeight: `${OUTPUT_LINE_HEIGHT}px` }}>
        {lines.map((line, i) => (
          <div key={i} className="flex items-start hover:bg-muted/40">
            <span className="w-10 shrink-0 select-none pr-2.5 text-right text-[10.5px] tabular-nums text-muted-foreground/50">
              {lineStart + i}
            </span>
            <pre className="min-w-0 flex-1 whitespace-pre pr-3 text-foreground/90">{highlightCode(line)}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}

const INLINE_RE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\n]+\*)|(~~[^~]+~~)|(\[[^\]]+\]\([^)\s]+\))/g;

function renderInline(text: string, small = false): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  INLINE_RE.lastIndex = 0;
  while ((m = INLINE_RE.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, code, bold, italic, strike, link] = m;
    if (code)
      out.push(
        <code
          key={key++}
          className={cn(
            "rounded-sm bg-muted px-1 py-px font-mono",
            small ? "text-[11px] text-muted-foreground" : "text-[12.5px] text-foreground/90"
          )}
        >
          {code.slice(1, -1)}
        </code>
      );
    else if (bold)
      out.push(
        <strong key={key++} className={cn("font-semibold", small ? "text-foreground/80" : "text-foreground")}>
          {bold.slice(2, -2)}
        </strong>
      );
    else if (italic) out.push(<em key={key++}>{italic.slice(1, -1)}</em>);
    else if (strike)
      out.push(
        <s key={key++} className="opacity-70">
          {strike.slice(2, -2)}
        </s>
      );
    else if (link) {
      const lm = link.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (lm)
        out.push(
          <a
            key={key++}
            href={lm[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-foreground/30 underline-offset-2 transition-colors hover:decoration-foreground/70"
          >
            {lm[1]}
          </a>
        );
    }
    last = m.index + m[0].length;
    if (m[0].length === 0) INLINE_RE.lastIndex++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type MdBlock =
  | { kind: "p"; text: string }
  | { kind: "h"; level: number; text: string }
  | { kind: "code"; lang?: string; text: string }
  | { kind: "quote"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] };

function parseBlocks(src: string): MdBlock[] {
  const lines = src.split("\n");
  const blocks: MdBlock[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) {
      blocks.push({ kind: "p", text: para.join("\n") });
      para = [];
    }
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^```([^`]*)$/);
    if (fence) {
      flush();
      const lang = fence[1].trim() || undefined;
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ kind: "code", lang, text: buf.join("\n") });
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flush();
      blocks.push({ kind: "h", level: h[1].length, text: h[2] });
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      flush();
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ kind: "quote", text: buf.join("\n") });
      continue;
    }
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flush();
      const ordered = Boolean(ol);
      const items: string[] = [];
      while (i < lines.length) {
        const m = lines[i].match(ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*]\s+(.*)$/);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      blocks.push({ kind: ordered ? "ol" : "ul", items });
      continue;
    }
    if (line.trim() === "") {
      flush();
      i++;
      continue;
    }
    para.push(line);
    i++;
  }
  flush();
  return blocks;
}

export function Markdown({ text, className }: { text: string; className?: string }) {
  const blocks = React.useMemo(() => parseBlocks(text), [text]);
  return (
    <div className={cn("flex flex-col gap-3 font-sans text-[14.5px] leading-[23px] text-foreground/90", className)}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "h": {
            const cls =
              b.level <= 1
                ? "text-[18px] leading-[26px] font-semibold text-foreground"
                : b.level === 2
                  ? "text-[16px] leading-[24px] font-semibold text-foreground"
                  : "text-[14.5px] leading-[22px] font-semibold text-foreground";
            return (
              <p key={i} className={cls}>
                {renderInline(b.text)}
              </p>
            );
          }
          case "code":
            return <CodeBlock key={i} code={b.text} lang={b.lang} className="bg-muted/30" />;
          case "quote":
            return (
              <blockquote key={i} className="border-l-2 border-border pl-3 text-muted-foreground">
                {renderInline(b.text)}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={i} className="flex flex-col gap-1">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-2">
                    <span aria-hidden="true" className="select-none text-muted-foreground">•</span>
                    <span className="min-w-0">{renderInline(it)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="flex flex-col gap-1">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-2">
                    <span className="select-none tabular-nums text-muted-foreground">{j + 1}.</span>
                    <span className="min-w-0">{renderInline(it)}</span>
                  </li>
                ))}
              </ol>
            );
          default:
            return (
              <p key={i} className="whitespace-pre-line text-pretty">
                {renderInline(b.text)}
              </p>
            );
        }
      })}
    </div>
  );
}
