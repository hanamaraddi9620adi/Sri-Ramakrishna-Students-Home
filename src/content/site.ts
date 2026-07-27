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

/* ── Phase 2 content ──────────────────────────────────────────── */

export const admissions = {
  eligibility: [
    "A strong academic record — merit is the first door into the Home.",
    "Genuine economic need — the Home exists for students whose families cannot afford Bengaluru.",
    "Admission to (or studying in) a recognised college in Bengaluru — engineering, MBA, MCA, BCA or another path.",
    "Willingness to live the Home's way: the morning and evening prayers, the turns, and the shared responsibility.",
  ],
  process: [
    {
      step: "Apply",
      text: "Fill the application form below. It reaches the Home's office directly.",
    },
    {
      step: "Committee review",
      text: "The management committee examines every application on merit and need, and shortlists candidates.",
    },
    {
      step: "Interview",
      text: "Shortlisted applicants are called to the Home for an interview with the committee.",
    },
    {
      step: "Selection",
      text: "Selected students are informed and welcomed into the Home. Boarding and lodging are completely free.",
    },
  ],
  documents: [
    "Marks cards of the last examination passed",
    "Proof of college admission",
    "Family income certificate",
    "Aadhaar or other identity proof",
    "Two passport-size photographs",
  ],
  note: "Bring original documents to the interview. Submitting an application does not guarantee admission — seats are limited and the committee's decision is final.",
};

export const donate = {
  intro:
    "For over a century the Home has charged its residents nothing. Every meal served and every bed kept has been paid for by people who believe a poor student's education is worth protecting. That circle of givers is what keeps the Home alive.",
  /** [EDIT] every field below with the trust's official details from the management. */
  bank: {
    accountName: "[EDIT] Account name as per bank records",
    bankName: "[EDIT] Bank & branch",
    accountNumber: "[EDIT] Account number",
    ifsc: "[EDIT] IFSC code",
    upiId: "[EDIT] UPI ID (e.g. home@bank)",
  },
  /** Set true once the real details above are filled, to show the bank block publicly. */
  detailsReady: false,
  inKind: [
    "Rice, dal and provisions for the kitchen",
    "Vegetables and groceries",
    "Books and study materials",
    "Cots, mattresses and daily-use items",
    "Sponsoring a student's annual stay",
  ],
  receiptsNote:
    "[EDIT] Add the management's official line on donation receipts / 80G exemption here.",
};

/** Gallery albums. Add images to /public/gallery/<album-folder>/ and list them here. */
export const galleryAlbums = [
  {
    title: "The Home",
    description: "The building, the prayer hall, the dining hall and the rooms.",
    photos: [] as { src: string; alt: string }[],
  },
  {
    title: "Daily life",
    description: "Prayers, meals, study hours and the day's turns.",
    photos: [] as { src: string; alt: string }[],
  },
  {
    title: "Events & festivals",
    description: "Celebrations, anniversaries and gatherings through the year.",
    photos: [] as { src: string; alt: string }[],
  },
];

/** News & announcements. Newest first. Move to the database in Phase 3. */
export const news = [
  {
    date: "2026",
    title: "The Home's website goes live",
    text: "After more than a century of service, Sri Ramakrishna Students Home now has its own home on the web — built by one of its residents. Admissions information, the Home's story and ways to support us are now available here.",
  },
  // Add new items above this line:
  // { date: "2026-08-01", title: "…", text: "…" },
];
