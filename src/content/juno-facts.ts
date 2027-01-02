import { education, lookingFor, openTo, profile } from "./profile";

const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** The few facts Juno's answers repeat, taken from the profile so they cannot drift. */
export const dossierFacts = {
  role: profile.currentRole,
  org: "MapMyIndia",
  email: profile.email,
  calendly: profile.calendly,
  lookingFor: upper(lookingFor),
  openTo: upper(openTo),
  degree: education.degree,
  school: education.school,
  cgpa: education.detail.replace("CGPA ", "").replace(" / 10.0", " out of 10"),
  resume: "/Ali_Azam_Kazmi_.pdf",
  awaiting: "Notice period, salary and references aren’t on the site.",
};
