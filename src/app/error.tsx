"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <AlertTriangle className="h-12 w-12 text-neon-amber" />
      <h1 className="mt-6 text-4xl font-black text-white">Something failed</h1>
      <p className="mt-3 text-zinc-400">{error.message || "The dashboard could not load."}</p>
      <Button onClick={reset} variant="primary" className="mt-8">
        Try again
      </Button>
    </section>
  );
}
