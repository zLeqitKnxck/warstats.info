import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdSlot } from "@/components/ad-slot";
import { PlayerSearch } from "@/components/player-search";
import { Panel, SectionHeader } from "@/components/ui/panel";
import { getLandingPage, landingPages } from "@/content/landing-pages";
import { siteConfig } from "@/lib/site";

export function generateStaticParams() {
  return landingPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getLandingPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `${siteConfig.url}/${page.slug}` },
    openGraph: { title: page.title, description: page.description, images: [siteConfig.ogImage] },
    twitter: { title: page.title, description: page.description, images: [siteConfig.ogImage] }
  };
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getLandingPage(slug);
  if (!page) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: page.description,
    url: `${siteConfig.url}/${page.slug}`
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div>
            <SectionHeader eyebrow={page.eyebrow} title={page.title}>
              <p>{page.description}</p>
            </SectionHeader>
            <div className="mt-8">
              <PlayerSearch />
            </div>
          </div>
          <AdSlot id={`${page.slug}-sidebar`} variant="sidebar" className="hidden lg:flex" />
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-5 px-4 pb-12 sm:px-6 lg:px-8">
        {page.sections.map((section) => (
          <Panel key={section.title} className="p-5">
            <h2 className="text-2xl font-black text-white">{section.title}</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-zinc-300">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Panel>
        ))}
        {page.faqs ? (
          <Panel className="p-5">
            <h2 className="text-2xl font-black text-white">FAQ</h2>
            <div className="mt-4 grid gap-4">
              {page.faqs.map((faq) => (
                <div key={faq.question} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                  <h3 className="font-black text-white">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{faq.answer}</p>
                </div>
              ))}
            </div>
          </Panel>
        ) : null}
        <Panel className="p-5">
          <h2 className="text-2xl font-black text-white">Related pages</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {landingPages
              .filter((item) => item.slug !== page.slug)
              .slice(0, 6)
              .map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className="focus-ring rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:text-white"
                >
                  {item.title}
                </Link>
              ))}
          </div>
        </Panel>
      </section>
    </>
  );
}
