// The front door's product story (2026-12-14). Every line is from Ali's own
// answers (PROFILE.md "Answers for the résumé", "Mappls Shop" results) or the
// résumé. The revenue amount stays off: Ali is not sure he may share it.

export const leadCase = {
  name: "Mappls Shop",
  slug: "mappls-shop-admin",
  line: "From manual billing to a self-serve store inside the Mappls app",
  problem:
    "Device subscription renewals were billed by hand: lookups, re-keying and re-checking, with judgement calls nobody had written down.",
  did:
    "Wrote the PRD, designed the UX and drove delivery with engineering, QA and operations: an in-app store for renewals and vehicle-tracking gadgets on Razorpay and Odoo, with renewal conversion as the North Star.",
  results: [
    { value: "4×", label: "Collections vs the manual process" },
    { value: "80%", label: "Less manual operations work" },
    { value: "6,500+", label: "Users since the Oct 2026 launch" },
  ],
};

export const alsoOwned: { name: string; line: string; href?: string }[] = [
  { name: "Mappls Intouch", line: "Fleet-operator app running 10,000+ active vehicles, built to scale to 50,000.", href: "/missions/intouch" },
  { name: "IOCL GeoRTD", line: "30,000+ Indian Oil routes loaded into AWS S3, with route data handling and corrections.", href: "/missions/iocl-geortd" },
  { name: "Indane Yatra Mitra", line: "LPG-tanker tracking for Indian Oil, rated 4.5/5 on Google Play.", href: "/missions/indane-yatra-mitra" },
  { name: "Mappls MyKids", line: "School-bus app prototype for attendants, drivers, parents and school admins." },
  { name: "Cars24 auto-emailer", line: "An automated emailer built for Cars24." },
];
