"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { stripReplPrompts, useLearning } from "./LearningProvider";

interface DocContentProps {
  html: string;
}

export function DocContent({ html }: DocContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { openPlaygroundWithCode } = useLearning();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    // 1. Intercept internal /docs/ links for SPA navigation
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href) return;
      if (href.startsWith("/docs/") && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        router.push(href);
      }
    };
    root.addEventListener("click", handleClick);

    // 2. Enhance every code block with Copy & Run buttons
    const blocks = root.querySelectorAll("div.highlight");
    blocks.forEach((block) => {
      if (block.querySelector(".pythonify-code-actions")) return;
      const pre = block.querySelector("pre");
      if (!pre) return;

      const wrapper = block as HTMLElement;
      wrapper.style.position = "relative";

      const actions = document.createElement("div");
      actions.className = "pythonify-code-actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.textContent = "Copy";
      copyBtn.className = "pythonify-code-btn";
      copyBtn.onclick = async () => {
        const rawText = pre.innerText || pre.textContent || "";
        const cleaned = stripReplPrompts(rawText);
        try {
          await navigator.clipboard.writeText(cleaned || rawText);
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = "Copy";
          }, 1500);
        } catch {}
      };

      actions.appendChild(copyBtn);

      // Add "Try" button for Python code blocks
      const parentClasses = block.parentElement?.className || "";
      const isPython =
        parentClasses.includes("highlight-python") ||
        parentClasses.includes("highlight-pycon") ||
        parentClasses.includes("highlight-default") ||
        (pre.textContent || "").includes(">>> ");

      if (isPython) {
        const runBtn = document.createElement("button");
        runBtn.type = "button";
        runBtn.textContent = "▶ Try";
        runBtn.className = "pythonify-code-btn pythonify-code-btn-run";
        runBtn.onclick = () => {
          const rawText = pre.innerText || pre.textContent || "";
          openPlaygroundWithCode(rawText);
        };
        actions.appendChild(runBtn);
      }

      wrapper.appendChild(actions);
    });

    return () => {
      root.removeEventListener("click", handleClick);
    };
  }, [html, router, openPlaygroundWithCode]);

  return (
    <div
      ref={containerRef}
      className="python-doc-content"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
