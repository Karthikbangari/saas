"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyLink({ url, label = "Copy link" }: { url: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked (insecure context); select fallback.
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <Button variant="secondary" size="sm" onClick={copy} type="button">
      {copied ? "Copied ✓" : label}
    </Button>
  );
}
