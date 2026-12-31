'use client';

import ReactMarkdown from 'react-markdown';

import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';

interface MarkdownProps {
  children: string;
}

/**
 * The app's Markdown renderer. Shared: task descriptions, quick task
 * descriptions, and both of their live previews go through here, so what the
 * preview shows is what the saved note shows.
 *
 * `react-markdown` escapes raw HTML by default, so this is safe rendering
 * without a separate sanitizer. No raw HTML passthrough.
 *
 * **Soft line breaks are hard breaks** (`remark-breaks`). CommonMark folds a
 * single newline into a space, so four lines typed as a quick list came out as
 * one run-on paragraph — correct by the spec, and wrong for a notes field
 * nobody opened to write prose in. Every comment box people actually use makes
 * the same call.
 *
 * No `@tailwindcss/typography`: Tailwind 4 does not ship it and the surface is
 * small. Every block element gets explicit classes instead, because the global
 * reset strips list markers and table borders otherwise — that reset is what
 * once turned "1. detalle" into "detalle".
 */
export function Markdown({ children }: MarkdownProps) {
  return (
    <div className="text-sm leading-relaxed text-foreground">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          h1: ({ children: c }) => <h1 className="mb-2 mt-3 text-base font-semibold">{c}</h1>,
          h2: ({ children: c }) => <h2 className="mb-2 mt-3 text-base font-semibold">{c}</h2>,
          h3: ({ children: c }) => <h3 className="mb-1.5 mt-2 text-sm font-semibold">{c}</h3>,
          p: ({ children: c }) => <p className="my-1">{c}</p>,
          ol: ({ children: c }) => <ol className="my-1 list-decimal space-y-0.5 pl-5">{c}</ol>,
          ul: ({ children: c }) => <ul className="my-1 list-disc space-y-0.5 pl-5">{c}</ul>,
          li: ({ children: c, ...rest }) => (
            // A GFM task item carries `- [ ]`, which react-markdown renders as
            // a checkbox INSIDE the li. Its own marker would sit next to that
            // checkbox and read as two bullets, so the marker goes.
            <li
              className={
                'className' in rest && String(rest.className).includes('task-list-item')
                  ? 'ml-[-1.25rem] list-none leading-relaxed'
                  : 'leading-relaxed'
              }
            >
              {c}
            </li>
          ),
          input: ({ checked, type }) =>
            type === 'checkbox' ? (
              <input
                type="checkbox"
                checked={checked}
                readOnly
                // Read-only on purpose: this is a rendered note, not a form.
                // Ticking here would not reach the stored text.
                className="mr-1.5 size-3.5 translate-y-[2px] rounded border-input accent-primary"
              />
            ) : null,
          strong: ({ children: c }) => <strong className="font-semibold">{c}</strong>,
          em: ({ children: c }) => <em className="italic">{c}</em>,
          del: ({ children: c }) => <del className="text-muted-foreground">{c}</del>,
          code: ({ children: c }) => (
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{c}</code>
          ),
          pre: ({ children: c }) => (
            <pre className="my-2 overflow-x-auto rounded-md bg-muted p-3 text-xs">{c}</pre>
          ),
          blockquote: ({ children: c }) => (
            <blockquote className="my-2 border-l-2 border-border pl-3 italic text-muted-foreground">
              {c}
            </blockquote>
          ),
          // The field's own hint promises tables. Unstyled they came out as
          // bare text in a grid, because the reset drops borders and padding.
          // Wrapped so a wide table scrolls instead of stretching the card.
          table: ({ children: c }) => (
            <div className="my-2 overflow-x-auto">
              <table className="w-full border-collapse text-xs">{c}</table>
            </div>
          ),
          thead: ({ children: c }) => <thead className="bg-muted/50">{c}</thead>,
          th: ({ children: c }) => (
            <th className="border border-border px-2 py-1 text-left font-semibold">{c}</th>
          ),
          td: ({ children: c }) => <td className="border border-border px-2 py-1">{c}</td>,
          // Open markdown links in a new tab with rel=noreferrer by default.
          a: ({ href, children: linkChildren, ...rest }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="text-primary underline underline-offset-2 hover:opacity-80"
              {...rest}
            >
              {linkChildren}
            </a>
          ),
          hr: () => <hr className="my-3 border-border" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
