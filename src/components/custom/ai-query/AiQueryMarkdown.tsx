"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export interface AiQueryMarkdownProps {
  content: string;
}

export function AiQueryMarkdown({ content }: AiQueryMarkdownProps) {
  return (
    <div className="max-w-none text-slate-700 text-sm sm:text-[15px] leading-relaxed break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          hr: () => <hr className="my-4 border-slate-200" />,
          h1: ({ children }) => (
            <h1 className="mt-4 mb-2 text-lg sm:text-xl font-bold text-slate-900">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-4 mb-2 flex items-center gap-2 text-base sm:text-lg font-bold text-slate-800">
              <span className="h-4 w-1 rounded-full bg-emerald-500" />
              <span>{children}</span>
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-3 mb-1.5 text-sm sm:text-base font-semibold text-slate-800">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-900">{children}</strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-600 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-700"
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="my-2.5 space-y-1.5 pl-5 list-disc marker:text-emerald-600">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2.5 space-y-1.5 pl-5 list-decimal marker:font-semibold marker:text-slate-700">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className?.includes("language-"));
            return (
              <code
                className={
                  isBlock
                    ? "block my-3 rounded-xl bg-slate-900 p-4 font-mono text-xs sm:text-sm text-slate-100 overflow-x-auto"
                    : "rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800"
                }
                {...props}
              >
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="px-3 py-2">{children}</th>,
          td: ({ children }) => (
            <td className="border-t border-slate-100 px-3 py-2">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
