"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { displayTag, normalizeTag } from "@/lib/clash/tags";

type Favorite = {
  type: "player" | "clan";
  tag: string;
  name: string;
};

const key = "warstats-favorites";

export function FavoriteButton({ type, tag, name }: Favorite) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const favorites = getFavorites();
    setActive(favorites.some((favorite) => favorite.type === type && favorite.tag === normalizeTag(tag)));
  }, [tag, type]);

  function toggle() {
    const favorites = getFavorites();
    const normalized = normalizeTag(tag);
    const exists = favorites.some((favorite) => favorite.type === type && favorite.tag === normalized);
    const next = exists
      ? favorites.filter((favorite) => !(favorite.type === type && favorite.tag === normalized))
      : [{ type, tag: normalized, name }, ...favorites].slice(0, 20);
    localStorage.setItem(key, JSON.stringify(next));
    setActive(!exists);
  }

  return (
    <Button variant={active ? "primary" : "secondary"} size="sm" onClick={toggle}>
      <Star className="h-4 w-4" />
      {active ? "Saved" : `Save ${displayTag(tag)}`}
    </Button>
  );
}

function getFavorites(): Favorite[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]") as Favorite[];
  } catch {
    return [];
  }
}
