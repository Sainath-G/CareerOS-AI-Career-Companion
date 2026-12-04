import { LiveFeedCategory, LiveFeedItem, LiveFeedResponse } from '../types/career';

// Curated, evergreen pointers to official portals. These are NOT live listings and carry no dates.
// Used when the live feed backend is unavailable so the Opportunities section is never empty.

const ITEMS: LiveFeedItem[] = [
  {
    id: 'off-ncs',
    title: 'National Career Service (NCS) portal',
    category: 'Government Jobs',
    sourceName: 'ncs.gov.in',
    summary: 'Official Government of India portal for jobs, career counselling and skill resources.',
    details: 'Create a free profile, search jobs by location and qualification, and use the career resources.',
    statusNote: 'Open the portal for current openings and dates.',
    url: 'https://www.ncs.gov.in',
  },
  {
    id: 'off-ssc',
    title: 'Staff Selection Commission (SSC)',
    category: 'Government Jobs',
    sourceName: 'ssc.gov.in',
    summary: 'Official notices and exam calendar for central government recruitment.',
    details: 'Read the official notification for eligibility, syllabus and application steps.',
    statusNote: 'Check the official site for current notifications.',
    url: 'https://ssc.gov.in',
  },
  {
    id: 'off-upsc',
    title: 'Union Public Service Commission (UPSC)',
    category: 'Government Jobs',
    sourceName: 'upsc.gov.in',
    summary: 'Official source for civil services and engineering services exam notices.',
    details: 'Always rely on the official notice for eligibility and dates.',
    statusNote: 'Check the official site for the current exam calendar.',
    url: 'https://www.upsc.gov.in',
  },
  {
    id: 'off-linkedin-jobs',
    title: 'Entry-level job search on LinkedIn',
    category: 'Private Jobs',
    sourceName: 'linkedin.com',
    summary: 'Search entry-level and graduate roles and set job alerts for your target role.',
    details: 'Use filters for experience level, location and remote. Save a search to get alerts.',
    statusNote: 'Listings change daily. Open the site for current roles.',
    url: 'https://www.linkedin.com/jobs/',
  },
  {
    id: 'off-internshala',
    title: 'Internshala internships and trainings',
    category: 'Internships',
    sourceName: 'internshala.com',
    summary: 'Large board of internships and short trainings for students and freshers.',
    details: 'Filter by field, location, stipend and work-from-home. Apply with a short, specific note.',
    statusNote: 'Open the site for current internships.',
    url: 'https://internshala.com',
  },
  {
    id: 'off-aicte-intern',
    title: 'AICTE internship portal',
    category: 'Internships',
    sourceName: 'internship.aicte-india.org',
    summary: 'Official AICTE portal that connects students with internship opportunities.',
    details: 'Register with your college details and browse available internships.',
    statusNote: 'Open the portal for current openings.',
    url: 'https://internship.aicte-india.org',
  },
  {
    id: 'off-nsp',
    title: 'National Scholarship Portal',
    category: 'Scholarships',
    sourceName: 'scholarships.gov.in',
    summary: 'One place to find and apply for central and state scholarship schemes.',
    details: 'Keep your income certificate, marksheets, ID proof and bank details ready before applying.',
    statusNote: 'Open the portal for current schemes and last dates.',
    url: 'https://scholarships.gov.in',
  },
  {
    id: 'off-ias',
    title: 'Summer research fellowships (Indian Academy of Sciences)',
    category: 'Research & Fellowships',
    sourceName: 'ias.ac.in',
    summary: 'Academies run summer research fellowship programmes for students.',
    details: 'Check the official site for eligibility, how to apply and the current schedule.',
    statusNote: 'Dates change every year. Check the official site.',
    url: 'https://www.ias.ac.in',
  },
  {
    id: 'off-devfolio',
    title: 'Devfolio hackathons',
    category: 'Hackathons & Tech News',
    sourceName: 'devfolio.co',
    summary: 'Find hackathons across India, form a team and submit your project.',
    details: 'Start with a beginner-friendly event, keep the scope small and prepare a 2-minute demo.',
    statusNote: 'Open the site for upcoming events.',
    url: 'https://devfolio.co/hackathons',
  },
  {
    id: 'off-devpost',
    title: 'Devpost hackathons',
    category: 'Hackathons & Tech News',
    sourceName: 'devpost.com',
    summary: 'Global hackathons with prizes, many of them online and free to join.',
    details: 'Filter by online events and by theme to find a good fit.',
    statusNote: 'Open the site for upcoming events.',
    url: 'https://devpost.com/hackathons',
  },
  {
    id: 'off-nptel',
    title: 'NPTEL and SWAYAM free courses',
    category: 'Internships',
    sourceName: 'nptel.ac.in',
    summary: 'Free university-level courses with optional low-cost certification.',
    details: 'Pick one course for your branch and finish it. Certificates add weight to a resume.',
    statusNote: 'Check the site for current course runs.',
    url: 'https://nptel.ac.in',
  },
];

export function buildOfflineFeed(category: LiveFeedCategory, query = ''): LiveFeedResponse {
  const q = query.trim().toLowerCase();
  let items = ITEMS;

  if (category !== 'All Live Programs') {
    items = ITEMS.filter((i) => i.category === category);
  }
  if (q) {
    const matched = items.filter((i) =>
      `${i.title} ${i.summary} ${i.details}`.toLowerCase().includes(q)
    );
    if (matched.length > 0) items = matched;
  }
  if (items.length === 0) items = ITEMS;

  return {
    category,
    query,
    fetchedAt: 'Offline guide (not live)',
    items,
    sources: items
      .filter((i) => i.url)
      .slice(0, 6)
      .map((i) => ({ title: i.title, uri: i.url as string })),
  };
}
