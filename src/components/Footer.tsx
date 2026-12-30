import Link from "next/link";
import { links, profile } from "@/content/profile";
import { orbitHasContent } from "@/content/orbit";
import { footerLine } from "@/content/voice";
import { tools, skillsLibrary } from "@/content/tools";
import { smaakServices } from "@/content/smaak-services";
import FooterHorizon from "./FooterHorizon";
import LocalTime from "./LocalTime";
import { ui } from "./ui";

// The same plain words as the dock, the menu and the phone tabs (2026-10-31
// flow): one name per place everywhere you navigate. Page headers keep
// their space names.
// Grouped (2026-12-16, Ali: "the ux is too complicated"): sixteen links in
// one flat list made the footer a wall. Three short columns, by what a
// visitor came for, in plain words.
const groups = [
  {
    title: "Work",
    links: [
      { href: "/missions", label: "Projects" },
      { href: "/field-notes", label: "Case studies" },
      { href: "/studio", label: "Freelance work" },
      { href: "/smaak", label: "Smaak.ux" },
      { href: "/dumbmoney", label: "DumbMoney" },
      { href: "/lab", label: "Experiments" },
      ...(orbitHasContent ? [{ href: "/orbit", label: "Interests" }] : []),
    ],
  },
  {
    title: "How I think",
    links: [
      { href: "/writing", label: "Writing" },
      { href: "/decisions", label: "How I decide" },
      { href: "/flight-data", label: "Site analytics" },
      { href: "/galaxy", label: "Galaxy 3D" },
    ],
  },
  // Every free tool and every Smaak.ux service, linked from every page
  // (2026-12-30), so each one is one click from anywhere and none is an
  // orphan. Both lists come from content, so a new page links itself.
  {
    title: "Free tools",
    links: [
      { href: "/tools", label: "All free tools" },
      ...tools.map((t) => ({ href: `/tools/${t.slug}`, label: t.name })),
      { href: `/tools/${skillsLibrary.slug}`, label: skillsLibrary.name },
    ],
  },
  {
    title: "Smaak.ux services",
    links: smaakServices.map((sv) => ({ href: `/smaak/${sv.slug}`, label: sv.service })),
  },
  {
    title: "About me",
    links: [
      { href: "/about", label: "About" },
      { href: "/mission-history", label: "Experience" },
      { href: "/hire", label: "For recruiters" },
      { href: "/faq", label: "Questions" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className={ui.footer}>
      <FooterHorizon />
      <div className={ui.footerInner}>
        {groups.map((g) => (
          <div key={g.title} className={ui.footerCol}>
            <p className={ui.label}>{g.title}</p>
            <div className={ui.footerLinks} data-long={g.title === "Free tools" || undefined}>
              {g.links.map((n) => (
                <Link key={n.href} href={n.href} className={ui.footerLink}>
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
        ))}

        <div className={ui.footerCol}>
          <p className={ui.label}>Elsewhere</p>
          <div className={ui.footerLinks}>
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={ui.footerLink}
                target="_blank"
                rel="noreferrer noopener"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>

        <div className={ui.footerCol}>
          <p className={ui.label}>Contact</p>
          <a href={`mailto:${profile.email}`} className={ui.footerLink}>
            {profile.email}
          </a>
          <a
            href={profile.calendly}
            className={ui.footerLink}
            target="_blank"
            rel="noreferrer noopener"
          >
            Book a slot
          </a>
          <p className={ui.footerLink}>{profile.location}</p>
        </div>
      </div>

      <div className={ui.wordmark} aria-hidden="true">
        <div className={ui.wordmarkText}>AAK</div>
      </div>

      <div className={ui.footerBase}>
        <span className={ui.footerRow}>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>{profile.location}</span>
          <span className={ui.footerAside}>{footerLine}</span>
        </span>
        <span className={ui.footerRow}>
          <LocalTime />
        </span>
      </div>
    </footer>
  );
}
