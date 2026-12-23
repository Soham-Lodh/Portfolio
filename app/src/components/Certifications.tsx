import { useRef, useState } from "react";
import ArcGallery, { type ArcItem } from "./ArcGallery";
import SectionSearch, { matchesSearch, NoMatches } from "./SectionSearch";
import { CERTIFICATIONS } from "../data/portfolio";

const ITEMS: ArcItem[] = CERTIFICATIONS.map((cert) => ({
  image: cert.url,
  title: cert.issuer,
  caption: `${cert.name} · ${cert.year}`,
  href: cert.url,
}));

export default function Certifications() {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const matches = ITEMS.filter(item => matchesSearch(query, item.title, item.caption ?? ""));
  return (
    <section id="certifications" aria-labelledby="certifications-heading" className="pt-20 md:pt-24">
      <div className="mx-auto mb-8 max-w-7xl px-4 md:px-8">
        <div className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent">
          // CREDENTIALS
        </div>
        <div className="search-heading">
          <h2 id="certifications-heading" className="text-4xl font-bold text-pearl md:text-5xl">
            Certifications
          </h2>
          <SectionSearch
            input={input}
            label="Search certifications"
            hint="Name, issuer, or year"
            value={query}
            onChange={setQuery}
          />
        </div>
      </div>
      {query.trim() && matches.length > 0 && (
        <p className="certificate-count mx-auto max-w-7xl px-4 text-base text-silver md:px-8" role="status">
          {matches.length === 1 ? "1 certification" : `${matches.length} certifications`}
        </p>
      )}
      <ArcGallery
        items={ITEMS}
        results={query.trim() ? matches : undefined}
        ratio={1.36}
        curve={0.9}
        split={0.6}
        parallax={0}
        contain
        autoAdvance={5000}
        accent="#a5a6ff"
        ink="rgba(244, 244, 248, 0.78)"
      />
      {!matches.length && (
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <NoMatches
            section="certifications"
            suggestion="Try another certificate name, issuer, or year."
            reset={() => {
              setQuery("");
              input.current?.focus({ preventScroll: true });
            }}
          />
        </div>
      )}
    </section>
  );
}
