import Link from "next/link";
import { links, profile } from "@/content/profile";
import { orbitHasContent } from "@/content/orbit";
import { tools, skillsLibrary } from "@/content/tools";
import { smaakServices } from "@/content/smaak-services";
import { ui } from "./ui";

// Every page is linked from every page, so none is an orphan. The tool and
// service lists come from content: a new page links itself.
const groups = [
  {
    title: "Work",
    links: [
      { href: "/missions", label: "Projects" },
      { href: "/field-notes", label: "Case studies" },
      { href: "/dumbmoney", label: "DumbMoney" },
      { href: "/studio", label: "Design work" },
      { href: "/lab", label: "Experiments" },
      { href: "/writing", label: "Writing" },
      { href: "/decisions", label: "How I decide" },
      ...(orbitHasContent ? [{ href: "/orbit", label: "Interests" }] : []),
    ],
  },
  {
    title: "About me",
    links: [
      { href: "/about", label: "About" },
      { href: "/mission-history", label: "Experience" },
      { href: "/hire", label: "For recruiters" },
      { href: "/faq", label: "Questions" },
      { href: "/contact", label: "Contact" },
      { href: "/flight-data", label: "The site in numbers" },
      { href: "/fly", label: "The fighter jet game" },
      { href: "/play", label: "Playground" },
      { href: "/galaxy", label: "The old galaxy, in 3D" },
    ],
  },
  {
    title: "Smaak.ux, my studio",
    links: [{ href: "/smaak", label: "The studio" }, ...smaakServices.map((sv) => ({ href: `/smaak/${sv.slug}`, label: sv.service }))],
  },
  {
    title: "Free tools",
    links: [
      { href: "/tools", label: "All free tools" },
      ...tools.map((t) => ({ href: `/tools/${t.slug}`, label: t.name })),
      { href: `/tools/${skillsLibrary.slug}`, label: skillsLibrary.name },
    ],
  },
];

export default function Footer() {
  return (
    <footer className={ui.footer}>
      <div className={ui.footerInner}>
        {groups.map((g) => (
          <div key={g.title} className={ui.footerCol}>
            <p className={ui.footerTitle}>{g.title}</p>
            <div className={ui.footerLinks}>
              {g.links.map((n) => (
                <Link key={n.href} href={n.href} className={ui.footerLink}>
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
        <div className={ui.footerCol}>
          <p className={ui.footerTitle}>Elsewhere</p>
          <div className={ui.footerLinks}>
            <a href={`mailto:${profile.email}`} className={ui.footerLink}>
              Email
            </a>
            {links.map((l) => (
              <a key={l.href} href={l.href} className={ui.footerLink} target="_blank" rel="noreferrer noopener">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <p className={ui.footerBase}>
        © {new Date().getFullYear()} {profile.name}, {profile.location}. No cookies.
      </p>
    </footer>
  );
}
