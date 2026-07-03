"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function EmbedCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this snippet:", code);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between border-b border-border bg-surface-muted px-4 py-2">
        <span className="text-xs font-medium text-muted">HTML</span>
        <Button variant="ghost" size="sm" onClick={copy} type="button">
          {copied ? "Copied ✓" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto bg-surface p-4 text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
