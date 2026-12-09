/**
 * Everything the site says about you lives here.
 * Items marked TODO are placeholders waiting on real details.
 */

export type Experience = {
  role: string;
  org: string;
  start: string;
  end: string;
  summary: string;
  highlights: string[];
};

export type Project = {
  slug: string;
  title: string;
  org: string;
  year: string;
  category: "Cloud & Infrastructure" | "Quantum & HPC" | "Digital Platforms";
  role: string;
  summary: string;
  impact: string[];
  /** Longer write-up shown on the project's own page. Each string is a paragraph. */
  story: { heading: string; body: string[] }[];
  tags: string[];
  links: { label: string; href: string }[];
};

export const profile = {
  name: "Your Name", // TODO: your name as it should appear
  title: "Technology Executive", // TODO: your current title
  tagline:
    "I lead teams that build the platforms people depend on: from cloud infrastructure for a college of engineering to quantum computing at national-lab scale.",
  location: "Colorado", // TODO: confirm
  availability: "Open to board, advisory, and leadership conversations", // TODO: confirm or remove

  about: [
    "I work where ambitious technology meets institutions that have to get it right. My teams have stood up cloud platforms under crisis timelines, built digital libraries used by educators nationwide, and helped bring a quantum computer online beside one of the world's fastest supercomputers.",
    "I care about the parts of leadership that don't show up on a slide: hiring well, making the call when the data is incomplete, and building organizations that keep shipping after I've moved on.",
  ], // TODO: rewrite in your own voice once the resume is in

  stats: [
    { value: "40+", label: "engineering apps delivered from the cloud" },
    { value: "3", label: "flagship platforms led" },
    { value: "K–12", label: "to quantum: the range of the work" },
  ],

  experience: [
    {
      role: "TODO: Most recent title",
      org: "TODO: Organization",
      start: "20XX",
      end: "Present",
      summary: "Placeholder until the resume arrives.",
      highlights: ["Outcome or responsibility", "Outcome or responsibility"],
    },
    {
      role: "TODO: Previous title",
      org: "TODO: Organization",
      start: "20XX",
      end: "20XX",
      summary: "Placeholder until the resume arrives.",
      highlights: ["Outcome or responsibility"],
    },
    {
      role: "TODO: Earlier title",
      org: "University of Colorado Boulder",
      start: "20XX",
      end: "20XX",
      summary: "Placeholder until the resume arrives.",
      highlights: ["Outcome or responsibility"],
    },
  ] satisfies Experience[],

  projects: [
    {
      slug: "ceas-cloud-platform",
      title: "CEAS Cloud Computing Platform",
      org: "University of Colorado Boulder, College of Engineering and Applied Science",
      year: "2020",
      category: "Cloud & Infrastructure",
      role: "Led the platform",
      summary:
        "A rapid COVID-19 response that put more than 40 engineering software applications in the cloud, free to students, faculty, and staff from anywhere with an internet connection.",
      impact: [
        "Launched in fall 2020 as campus went remote",
        "40+ licensed engineering applications available from any device",
        "Removed the need for students to be in a physical computer lab",
      ],
      story: [
        {
          heading: "The problem",
          body: [
            "Engineering coursework runs on heavyweight, licensed software that traditionally lived on lab machines. When the pandemic pushed instruction remote, students lost access to the tools their classes required.",
          ],
        },
        {
          heading: "What we built",
          body: [
            "A cloud computing environment that delivers the college's engineering software catalog to any internet-connected device, at no cost to students, faculty, or staff. It launched for the fall 2020 semester.",
          ],
        },
        {
          heading: "Why it mattered",
          body: [
            "The platform kept instruction moving through the disruption and outlasted it: remote access to specialized software became a standing part of how the college supports its community.",
          ],
        },
      ],
      tags: ["Cloud", "Virtual desktops", "Higher ed", "Crisis response"],
      links: [
        { label: "CU Boulder announcement", href: "https://www.colorado.edu/engineering/node/4593" },
      ],
    },
    {
      slug: "project-reimei",
      title: "Project Reimei",
      org: "Quantinuum · RIKEN",
      year: "2024",
      category: "Quantum & HPC",
      role: "Leadership role", // TODO: confirm your exact role
      summary:
        "Bringing a Quantinuum trapped-ion quantum computer online at RIKEN in Japan, integrated with the Fugaku supercomputer for hybrid quantum and high-performance computing research.",
      impact: [
        "Quantum computer installed on site at RIKEN",
        "Integrated with Fugaku for hybrid quantum–HPC workflows",
        "Cross-border program spanning hardware, software, and research partners",
      ],
      story: [
        {
          heading: "The goal",
          body: [
            "Reimei puts a Quantinuum trapped-ion quantum computer alongside Fugaku, one of the world's most powerful classical supercomputers, so researchers can explore problems that combine quantum and classical computation.",
          ],
        },
        {
          heading: "My part",
          body: [
            "TODO: Describe your specific role, the teams you led, and the decisions that mattered.",
          ],
        },
      ],
      tags: ["Quantum computing", "HPC", "International program"],
      links: [],
    },
    {
      slug: "teachengineering",
      title: "TeachEngineering.org",
      org: "University of Colorado Boulder",
      year: "Through 2024",
      category: "Digital Platforms",
      role: "Led development",
      summary:
        "A free digital library of standards-aligned K–12 engineering curriculum, used by teachers nationwide. Development was led from CU Boulder until stewardship moved to NCWIT in February 2024.",
      impact: [
        "Free, standards-aligned engineering curriculum for K–12 teachers",
        "Led development of the platform at CU Boulder",
        "Prepared the platform for its transition to NCWIT in 2024",
      ],
      story: [
        {
          heading: "The platform",
          body: [
            "TeachEngineering is a searchable digital library of hands-on engineering lessons and activities for K–12 classrooms, created by university engineering faculty and educators and offered at no cost.",
          ],
        },
        {
          heading: "My part",
          body: [
            "I led development of the platform at CU Boulder. In February 2024 TeachEngineering moved to the National Center for Women & Information Technology (NCWIT). TODO: add scale, team size, and what changed under your leadership.",
          ],
        },
      ],
      tags: ["EdTech", "Digital library", "K–12", "Open access"],
      links: [{ label: "TeachEngineering.org", href: "https://www.teachengineering.org" }],
    },
  ] satisfies Project[],

  skills: [
    {
      group: "Leadership",
      items: ["Executive strategy", "Org design & hiring", "Program delivery", "Partnerships", "Budget ownership"],
    },
    {
      group: "Technology",
      items: ["Cloud platforms", "Virtual desktop infrastructure", "HPC", "Quantum computing programs", "Web platforms"],
    },
    {
      group: "Domains",
      items: ["Higher education", "Research computing", "EdTech", "Public-private research partnerships"],
    },
  ],
};

export const categories = ["All", ...Array.from(new Set(profile.projects.map((p) => p.category)))] as const;
