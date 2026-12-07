import Image from "next/image";
import { Aperture, ArrowUpRight, Download, Mail, Phone } from "lucide-react";
import { AnalyticsEvents } from "@/components/analytics-events";
import { Film } from "@/components/film";
import { ShareButton } from "@/components/share-button";
import { InstagramIcon, YouTubeIcon } from "@/components/social-icons";
import brand from "@/config/brand.json";
import { analyticsEnabled } from "@/lib/analytics";

const contactPath = "/contact.vcf";
const links = [
  { label: "Instagram", href: brand.instagram, Icon: InstagramIcon, external: true, event: "Instagram click" },
  { label: "YouTube", href: brand.youtube, Icon: YouTubeIcon, external: true, event: "YouTube click" },
  { label: "Call us", href: `tel:${brand.phone}`, Icon: Phone, detail: brand.phoneDisplay, event: "Phone click" },
  { label: "Email us", href: `mailto:${brand.email}`, Icon: Mail, detail: brand.email, event: "Email click" },
];

export default function Home() {
  return (
    <div className="site relative isolate mx-auto grid">
      <header className="masthead flex items-center justify-between">
        <div className="wordmark flex items-center">
          {brand.logoPath ? (
            <Image src={brand.logoPath} width={360} height={159} alt={brand.name} className="official-logo" unoptimized />
          ) : (
            <>
              <span className="wordmark-mark" aria-hidden="true"><Aperture size={21} strokeWidth={1.8} /></span>
              <span>{brand.name}</span>
            </>
          )}
        </div>
        <p className="studio-status label flex items-center"><span aria-hidden="true" />{brand.studio}</p>
      </header>

      <main className="composition grid">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow label"><span aria-hidden="true" />{brand.eyebrow}</p>
          <h1 id="hero-title">
            <span className="headline-first">{brand.headline.first}</span>{" "}
            <span className="headline-second">{brand.headline.second} <em>{brand.headline.emphasis}</em></span>
          </h1>
          <p className="description">{brand.description}</p>
        </section>

        <Film title={brand.media.title} videoPath={brand.media.videoPath} posterPath={brand.media.posterPath}>
          <Image
            className="film-poster"
            src={brand.media.posterPath}
            alt=""
            fill
            sizes="(min-width: 1400px) 610px, (min-width: 840px) 46vw, calc(100vw - 32px)"
            preload
          />
        </Film>

        <div className="conversion">
          <a className="primary-action flex items-center justify-between" href={brand.website} data-track="Explore work click">
            Explore our work
            <span className="primary-arrow" aria-hidden="true"><ArrowUpRight size={22} strokeWidth={1.8} /></span>
          </a>
        </div>

        <nav className="contact-grid grid grid-cols-2" aria-label="Social and contact links">
          {links.map(({ label, href, Icon, detail, external, event }) => (
            <a
              key={event}
              className="contact-card"
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              data-track={event}
            >
              <span className="contact-icon"><Icon aria-hidden="true" size={19} strokeWidth={1.6} /></span>
              <span className="contact-text">
                {label}
                {detail && <span className="contact-detail">{detail}</span>}
              </span>
              <ArrowUpRight className="contact-arrow" size={15} strokeWidth={1.6} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </main>

      <footer className="footer flex items-center justify-between">
        <p className="footer-note label">{brand.footer}</p>
        <div className="footer-tools flex items-center">
          <a href={contactPath} className="tool-button" download="dodo-prod.vcf" data-track="Save contact click">
            <Download size={16} aria-hidden="true" /> Save our contact
          </a>
          <ShareButton title={brand.name} url={brand.qrDestination} />
        </div>
      </footer>
      {analyticsEnabled && <AnalyticsEvents />}
    </div>
  );
}
