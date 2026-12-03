// Generated from portal.md — edit copy there, then update this file to match.

export const credit =
  "The Kobalt brand and original website were created by [Spin](https://spin.co.uk/).";

export const meta = {
  title: "Kobalt Client Product",
  // DRAFT — portal.md has no subtitle yet. Replace with the real one.
  subtitle: "One platform for writers, publishers and partners",
};

export const proofPoints = [
  {
    value: "300x",
    label: "Catalogue performance",
    note: "Faster loading for the largest catalogues, up to 1,000x the average size",
  },
  {
    value: "5,000",
    label: "Operational hours",
    note: "Saved across copyright and client service since song submissions launched",
  },
  {
    value: "85%",
    label: "B2B Provisioning",
    note: "Reduction in time to set up a partner portal, from 3 days to around 4.5 hours",
  },
  {
    value: "99%",
    label: "Accelerated internal access",
    note: "Faster access to client data for client service teams",
  },
  {
    value: "12",
    label: "B2B Partners",
    note: "Publishing partners set up and onboarded",
  },
];

export const sections = {
  context: [
    "In 2013, Kobalt launched its first client Portal, offering direct access to music and royalty data at a time when transparency in publishing was rare. It redefined service standards across the industry.",
    "As competitors caught up the legacy product, codebase and limitations of an on-prem stack limited what we could improve, and the cost of supporting clients began to grow again.",
    "Fast forward to Autumn 2026, and the original portal has been retired. In its place is one platform serving four surfaces - Kobalt writers directly, publishers and their rosters, white-labelled partner portals, and most recently KOSIGN.",
  ],

  realProblem: [
    "The data was never the problem - accessing and deciphering meaningful value, however, always was.",
    "Royalties arrived as quarterly statements. Registrations were invisible until someone chased them. Sync opportunities surfaced at payment, if at all. New songs arrived by email, text, and even sticky note - often incomplete. And on top of that, sub-publishers had no way to assess their portfolio or offer their own writers a meaningful view.",
    "Each of those gaps became a support request, so the cost of service scaled with the client base - just as the business needed to grow without it. Larger catalogues, multi-currency accounting and demand for partner portals added to the pressure.",
    "The challenge was to serve very different users - an individual songwriter, a publisher managing a roster, a partner operating under its own brand - without building and maintaining separate products.",
  ],

  myRole: [
    "I led experience strategy and execution across the platform, partnering with product, engineering, A&R, copyright, and client service teams to design and deliver the new experience before migrating clients away from the legacy product.",
    "That spanned the core journeys - royalty reporting, catalogue, registrations, sync and song submissions - and the foundations that let it flex across surfaces: a shared design system, a permissions model, B2B capabilities, and the accompanying white-label configuration.",
    "It’s also these same foundations that underpin KOSIGN, the self-serve surface, which operates as a proving ground for experiments brought back to Kobalt clients.",
  ],

  // portal.md has a placeholder after this sentence (what was deferred / migration sequencing) — not shown.
  strategyIntro:
    "Retiring a product clients relied on meant change had to be safe as well as better.",

  // portal.md also lists "Mobile parity", marked [confirm] — not shown until confirmed.
  strategyDecisions: [
    {
      title: "Daily data over quarterly statements",
      text: "a live feed of royalties by source and payment, with insights by income type, DSP, territory, writer and song, giving clients a reason to return between statement cycles",
    },
    {
      title: "Progressive disclosure over dashboards",
      text: "balance, then feed, then insights, then song-level detail and registrations by territory; complexity available, never imposed",
    },
    {
      title: "Quality at the point of entry",
      text: "song submission rebuilt as a guided three-step flow, with metadata validated on submission and co-writers suggested from Spotify links, a pattern proven in KOSIGN first",
    },
    {
      title: "Configuration over bespoke builds",
      text: "B2B and white-label portals assembled from branding and permission settings (8,000+ possible configurations) rather than custom work per partner",
    },
  ],

  reflection: [
    "The Portal reinforced that better tooling isn't only about information architecture or interaction. Adoption depended on performance, trust, and deliberate choices about which tasks to hand back to clients - and how - so that moving away from a tool built for super-users didn't create more work for client service teams.",
    "The biggest lesson was about habits. When usage is cyclical, the product has to earn its place between cycles - and more usage isn't always good news. A client logging in to chase a missing payment is a failure, not engagement. We stopped treating DAU/MAU as the goal and designed for confidence instead: answers available when needed, and tasks like song submission that feel quick and worth doing. The real bar is reduction in time spent supporting and servicing client issues that should really be designed away.",
  ],
};

// No Portal carousel images yet — the Work page preview stands in as the hero.
// Add Portal-1.1.png etc. to client/public and list them here.
export const carousel1Slides = [
  { id: "1.1", title: "", description: "", src: "/Preview-Portal.png", fullscreenSrc: "/Preview-Portal.png" },
];
