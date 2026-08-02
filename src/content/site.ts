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
  /** The live site. Change this if a real domain is ever sponsored. */
  url: "https://sri-ramakrishna-students-home.vercel.app",
  contact: {
    addressLines: [
      "67, Jain Temple Street, Sajjain Rao Circle",
      "V. V. Puram, Basavanagudi",
      "Bengaluru, Karnataka 560004",
    ],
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

/**
 * The Home's own photographs.
 *
 * To add more: drop the originals into HomePics/ and run
 *   node scripts/optimise-photos.mjs
 * which writes web-sized copies into public/photos/. Then list the
 * new file here with an honest `alt` description (screen readers and
 * search engines read it) and the album it belongs to.
 */
export const photos = {
  /** The wide front-gate photograph behind the home page hero. */
  hero: {
    src: "/photos/home6.jpg",
    alt: "The front of Sri Ramakrishna Students Home, its gate open under the tiled porch, with tall trees on either side.",
  },
  /** Shown beside the Home's story on the front page. */
  entrance: {
    src: "/photos/home7.jpg",
    alt: "The entrance porch of the Home with a rangoli drawn on the floor, under the board reading Sri Ramakrishna Students Home, Estd 1919.",
  },
} as const;

export const galleryAlbums = [
  {
    title: "The Home",
    description: "The building on Jain Temple Street, its gate and its verandas.",
    photos: [
      {
        src: "/photos/home6.jpg",
        alt: "The white front of the Home behind its compound wall, the gate closed, trees rising above the roof.",
      },
      {
        src: "/photos/home11.jpg",
        alt: "The Home seen from the street, its golden gate shut, pine trees in front of the three storeys.",
      },
      {
        src: "/photos/home2.jpg",
        alt: "The Home from the side of the road, with residents standing at the open gate.",
      },
      {
        src: "/photos/home7.jpg",
        alt: "The entrance porch with a rangoli on the floor and the founding year 1919 on the wall.",
      },
      {
        src: "/photos/home9.jpg",
        alt: "The wooden gates of the Home standing open beneath the centenary year board of 2018–2019.",
      },
      {
        src: "/photos/home8.jpg",
        alt: "The lit entrance of the Home at night, residents standing in the doorway.",
      },
    ],
  },
  {
    title: "Inside the Home",
    description: "The courtyard, the staircases and the blocks the residents live in.",
    photos: [
      {
        src: "/photos/home1.jpg",
        alt: "The inner courtyard, with two staircases meeting symmetrically above the doorway.",
      },
      {
        src: "/photos/home13.jpg",
        alt: "Sunlight falling across the courtyard staircase of the Home.",
      },
      {
        src: "/photos/home12.jpg",
        alt: "The courtyard looking towards the prayer hall on the ground floor.",
      },
      {
        src: "/photos/home5.jpg",
        alt: "The Centenary Block of 2018, seen from the courtyard below.",
      },
      {
        src: "/photos/home10.jpg",
        alt: "The Centenary Block from the open courtyard, its rooms rising on three sides.",
      },
      {
        src: "/photos/home14.jpg",
        alt: "The courtyard after rain, the blocks and their memorial boards on every floor.",
      },
      {
        src: "/photos/home16.jpg",
        alt: "Residents crossing the courtyard in the evening, seen from an upper floor.",
      },
    ],
  },
  {
    title: "Centenary & celebrations",
    description:
      "A hundred years of the Home, marked in 2018–19, and the gatherings of every year.",
    photos: [
      {
        src: "/photos/home4.jpg",
        alt: "The courtyard set for the centenary celebration, with a decorated stage and rows of covered chairs.",
      },
      {
        src: "/photos/home19.jpg",
        alt: "Well-wishers at the decorated entrance of the Home during the centenary celebrations.",
      },
    ],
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
