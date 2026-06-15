"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";

const key = "warpulse-consent-v1";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(localStorage.getItem(key) !== "accepted");
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-lg border border-white/10 bg-surface-panel/95 p-3 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-neon-cyan" />
          <p className="text-sm leading-6 text-zinc-300">
            We use only essential local storage today. Analytics and ads are placeholders until you enable them
            and connect a consent provider.
          </p>
        </div>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            localStorage.setItem(key, "accepted");
            setVisible(false);
          }}
        >
          <X className="h-4 w-4" />
          OK
        </Button>
      </div>
    </div>
  );
}
