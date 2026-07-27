/**
 * ─────────────────────────────────────────────────────────────────
 *  EDIT THIS FILE — all names, facts and text live here.
 *  Anything marked [EDIT] must be replaced with the Home's real
 *  details before going live. Components read from this file, so
 *  future Stewards / maintainers never need to touch page code
 *  just to fix a phone number or add a milestone.
 * ─────────────────────────────────────────────────────────────────
 */

export const site = {
  name: "Sri Ramakrishna Students Home",
  shortName: "The Home",
  city: "Bengaluru",
  founded: 1919,
  tagline: "A free home for deserving students, since 1919.",
  description:
    "Sri Ramakrishna Students Home, Bengaluru, has given free boarding and lodging to meritorious students from economically weaker families since 1919 — run day to day by the students themselves.",
  /** [EDIT] set your deployed URL once you have it, e.g. https://srkstudentshome.vercel.app */
  url: "https://example.vercel.app",
  contact: {
    /** [EDIT] full postal address of the Home */
    addressLines: ["[EDIT] Street address", "Bengaluru, Karnataka — [PIN]"],
    /** [EDIT] office phone */
    phone: "[EDIT phone]",
    /** [EDIT] official email */
    email: "[EDIT email]",
  },
};

export const stats = [
  { value: new Date().getFullYear() - site.founded, suffix: "+", label: "years of service" },
  { value: 0, prefix: "₹", label: "charged to any student — ever" },
  { value: 50, prefix: "~", label: "residents at a time" }, // [EDIT] exact count if you wish
  { value: 7, label: "student posts run the Home" },
];

/** The Order of the Day — the signature of this Home. Times from residents. */
export const dayOrder = [
  { time: "5:55", label: "First bell" },
  { time: "6:00", label: "Morning prayer · Bhagavad Gita" },
  { time: "Day", label: "Classes at our colleges" },
  { time: "6:55", label: "First bell" },
  { time: "7:00", label: "Evening prayer, till about 7:30" },
  { time: "After", label: "Dinner together, then the day's turns" },
];

/** The posts — held by final-year residents, handed over every year. */
export const posts = [
  {
    name: "Steward",
    role: "The senior-most post. Leads the residents and answers for the Home's day-to-day running.",
  },
  {
    name: "Turn List Putter (TLP)",
    role: "Allots the daily turns — the shared works of the Home — fairly among all residents.",
  },
  {
    name: "Veg Minister",
    role: "Looks after the vegetables that reach the kitchen each day.",
  },
  {
    name: "Stock Minister",
    role: "Keeps account of every item donated to the Home by well-wishers.",
  },
  {
    name: "Store Keeper",
    role: "Maintains the food store — provisions in, provisions out.",
  },
  {
    name: "Scholarship Section Manager",
    role: "Tracks scholarships, deadlines and documents for every resident.",
  },
  {
    name: "Collector",
    role: "Looks after the office — its records, letters and things.",
  },
];

/**
 * History timeline.
 * 1919 is fixed. Replace the [EDIT] entries with real milestones from
 * the Home's records — buildings, jubilees, notable old boys, etc.
 */
export const timeline = [
  {
    year: "1919",
    title: "The Home is founded",
    text: "Nearly three decades before Independence, the Home opens its doors in Bengaluru so that no deserving student is turned away from education for want of money.",
  },
  {
    year: "[EDIT]",
    title: "[EDIT] A milestone from the records",
    text: "[EDIT] e.g. the present building, a founder's story, an early benefactor.",
  },
  {
    year: "[EDIT]",
    title: "[EDIT] Another milestone",
    text: "[EDIT] e.g. golden jubilee, expansion, notable alumni.",
  },
  {
    year: "Today",
    title: "Run by the students it shelters",
    text: "Around fifty residents — engineering, MBA, MCA, BCA and other paths — keep the Home running themselves, exactly as generations before them did.",
  },
];

export const values = [
  {
    title: "Merit with need",
    text: "Admission is for students who have earned their place academically and cannot afford to stay in a city like Bengaluru.",
  },
  {
    title: "Completely free",
    text: "Boarding and lodging cost a resident nothing. The Home runs on the goodwill of donors and well-wishers.",
  },
  {
    title: "Self-governance",
    text: "There is no warden culture here. Residents hold the posts, keep the registers, allot the work and answer for the Home.",
  },
  {
    title: "A spiritual foundation",
    text: "The day begins and ends in the prayer hall, with the Bhagavad Gita — in the tradition of Sri Ramakrishna.",
  },
];

export const courses = [
  "Engineering",
  "MBA",
  "MCA",
  "BCA",
  "Other degree & diploma paths",
];
