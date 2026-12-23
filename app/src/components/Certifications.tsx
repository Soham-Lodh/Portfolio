import ArcGallery, { type ArcItem } from "./ArcGallery";
import { CERTIFICATIONS } from "../data/portfolio";

const ITEMS: ArcItem[] = CERTIFICATIONS.map((cert) => ({
  image: cert.url,
  title: cert.issuer,
  caption: `${cert.name} · ${cert.year}`,
  href: cert.url,
}));

const Certifications = ({ light }: { light: boolean }) => (
  <ArcGallery
    id="certifications"
    className="bg-transparent"
    items={ITEMS}
    ratio={1.36}
    curve={0.9}
    split={0.6}
    parallax={0}
    contain
    autoAdvance={5000}
    topInset={208}
    accent={light ? "#52459d" : "#a5a6ff"}
    ink={light ? "#444059" : "rgba(244, 244, 248, 0.78)"}
  >
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] mx-auto max-w-7xl px-4 pt-20 md:px-8 md:pt-24">
      <div className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent">
        Credentials
      </div>
      <h2 className="text-4xl font-bold text-pearl pb-5 md:text-5xl">
        Certifications
      </h2>
    </div>
  </ArcGallery>
);

export default Certifications;
