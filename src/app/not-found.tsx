import { SearchX } from "lucide-react";

import { PlayerSearch } from "@/components/player-search";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <SearchX className="h-12 w-12 text-neon-pink" />
      <h1 className="mt-6 text-4xl font-black text-white">Page not found</h1>
      <p className="mt-3 text-zinc-400">
        The route does not exist yet, or the tag was not available from the API.
      </p>
      <div className="mt-8 w-full">
        <PlayerSearch />
      </div>
      <ButtonLink href="/" variant="ghost" className="mt-6">
        Back home
      </ButtonLink>
    </section>
  );
}
