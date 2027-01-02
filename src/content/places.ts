/** Every main page is a place on the globe (components/world/Globe.tsx): latitude, longitude. */
export type Place = { href: string; label: string; say: string; at: [number, number] };

export const places: Place[] = [
  { href: "/", label: "Home", say: "Where the flight starts", at: [14, 0] },
  { href: "/missions", label: "Work", say: "Products, and what changed", at: [38, 36] },
  { href: "/field-notes", label: "Case studies", say: "Other people’s apps, taken apart", at: [2, 50] },
  { href: "/dumbmoney", label: "DumbMoney", say: "The company I run", at: [-30, 24] },
  { href: "/studio", label: "Design", say: "Brands, websites, interfaces", at: [28, 88] },
  { href: "/lab", label: "Experiments", say: "Things I built to find out", at: [-22, 82] },
  { href: "/tools", label: "Free tools", say: "Use one right now", at: [10, 124] },
  { href: "/writing", label: "Writing", say: "Guides and case studies", at: [44, 148] },
  { href: "/decisions", label: "How I decide", say: "Seven real calls", at: [-28, 142] },
  { href: "/mission-history", label: "Experience", say: "Every role, in order", at: [12, 182] },
  { href: "/about", label: "About", say: "Who is flying this", at: [-20, 214] },
  { href: "/hire", label: "For recruiters", say: "The thirty-second version", at: [34, 226] },
  { href: "/fly", label: "The jet game", say: "Twelve jets, one co-pilot", at: [2, 262] },
  { href: "/contact", label: "Contact", say: "Say hello", at: [32, 308] },
];

export const placeOf = (path: string) => places.find((p) => p.href === path) ?? places.find((p) => p.href !== "/" && path.startsWith(`${p.href}/`)) ?? (path.startsWith("/smaak") ? places.find((p) => p.href === "/studio") : undefined);
