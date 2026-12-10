/**
 * Everything the site says about you lives here.
 * Edit the text here and the site updates on the next deploy.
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
  name: "J. Franklin",
  title: "Research Computing & AI Executive",
  role: "Director, Research Services Office · NIST",
  tagline:
    "I lead the computing, data, and AI infrastructure behind world-class science: from high-performance computing at NIST to a hybrid quantum–supercomputing system built with RIKEN.",

  about: [
    "I'm the Director of the Research Services Office at the National Institute of Standards and Technology (NIST), where I oversee high-performance computing and laboratory automation, the Research Data and Computing Office, and Infrastructure Services, and lead the AI Enablement team that brings operational AI to the institute.",
    "Over 20+ years I've built technology organizations for scientific research and engineering institutions. At Quantinuum I was Global Head of IT and designed the architecture and infrastructure behind the world's first hybrid quantum supercomputer, a $50M program integrated with Japan's Fugaku. At CU Boulder's College of Engineering and Applied Science I ran IT for 11,000+ users and oversaw TeachEngineering.org, which reaches more than 4 million people a year.",
    "The through-line is the same: build resilient, secure platforms that let researchers focus on discovery, and build teams that keep delivering long after the launch.",
  ],

  stats: [
    { value: "20+", label: "years leading technology for science and engineering" },
    { value: "$50M", label: "hybrid quantum–supercomputing program delivered" },
    { value: "4M+", label: "annual users on TeachEngineering.org" },
  ],

  experience: [
    {
      role: "Director, Research Services Office",
      org: "National Institute of Standards and Technology (NIST)",
      start: "May 2026",
      end: "Present",
      summary:
        "Lead the research services that power NIST's scientific mission, spanning computing, data, infrastructure, and the institute's adoption of operational AI.",
      highlights: [
        "Oversee the High-Performance Computing and Laboratory Automation team",
        "Oversee the Research Data and Computing Office",
        "Oversee Infrastructure Services",
        "Head the AI Enablement team, leading operational AI across the institute",
      ],
    },
    {
      role: "Global Head of Information Technology",
      org: "Quantinuum",
      start: "Mar 2023",
      end: "Aug 2025",
      summary:
        "Led global IT strategy and operations across the US, EMEA, and APAC for a leading quantum computing company.",
      highlights: [
        "Designed the architecture and infrastructure for, and directed the $50M delivery of, the world's first hybrid quantum supercomputer, integrated with RIKEN's Fugaku",
        "Led a $22M global IT program with engineers, architects, and analysts across three regions",
        "Redesigned global hybrid cloud, SD-WAN, and edge infrastructure to segregate and secure production, development, and sensitive research environments",
        "Founded the IT PMO and grew the team from 11 to 30 in 14 months while cutting OPEX 15%",
        "Delivered $3M+ in annual savings through enterprise contract renegotiation and vendor consolidation",
        "Directed the compliance roadmap for PII, CUI, PTI, and CIP data against CIS, ISO, and GDPR",
      ],
    },
    {
      role: "Director, Information Technology",
      org: "University of Colorado Boulder · College of Engineering and Applied Science",
      start: "2019",
      end: "Mar 2023",
      summary:
        "Directed IT strategy, budget, and operations for 11,000+ students, faculty, staff, and researchers.",
      highlights: [
        "Oversaw the $3.8M NSF-funded TeachEngineering.org, serving 4M+ users a year",
        "Led the college's cloud computing platform, launched in fall 2020 as a COVID-19 response",
        "Engineered award-winning Azure scaling algorithms that saved $300K",
        "Received the College of Engineering Outstanding Staff Award (2020–2021)",
      ],
    },
    {
      role: "Chief Technologist",
      org: "University of Colorado Boulder · College of Engineering and Applied Science",
      start: "2016",
      end: "2019",
      summary: "Set the college's technical architecture and data strategy.",
      highlights: [
        "Ran a hybrid-cloud strategy (Azure and Nutanix) with rigorous RTO/RPO standards that delivered seven years of zero downtime",
        "Led data management and ETL to enable SQL and Power BI analytics",
      ],
    },
    {
      role: "Earlier career",
      org: "Systems, networks, and IT management",
      start: "2003",
      end: "2016",
      summary: "Built the foundation in hands-on infrastructure and operations.",
      highlights: [
        "Manager, Information Technology, University of Colorado Boulder (2012–2016)",
        "Senior Systems and Network Administrator, Community Alternatives (2010–2012)",
        "Systems and Network Administrator, United BioSource Corporation (2008–2010)",
        "Consultant and Technical Advisor, C&M Crating (2005–2008)",
        "Lead Service Desk Administrator, U.S. Army (2003)",
      ],
    },
  ] satisfies Experience[],

  education: "B.S., Computer Science (Software Engineering) and English, Radford University",

  projects: [
    {
      slug: "ceas-cloud-platform",
      title: "CEAS Cloud Computing Platform",
      org: "University of Colorado Boulder, College of Engineering and Applied Science",
      year: "2020",
      category: "Cloud & Infrastructure",
      role: "Director of IT · Led platform",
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
      year: "2023–2025",
      category: "Quantum & HPC",
      role: "Global Head of IT · Architect",
      summary:
        "The world's first hybrid quantum supercomputer: a $50M program that brought a Quantinuum trapped-ion quantum computer online at RIKEN in Japan, integrated with the Fugaku supercomputer.",
      impact: [
        "$50M mission-critical program delivered",
        "Quantum computer integrated with Fugaku for hybrid quantum–HPC workflows",
        "Went into operation at RIKEN's Wako campus in February 2025",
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
            "As Quantinuum's Global Head of IT, I designed the architecture and infrastructure that supported the project and directed its delivery: the technical design and roadmap for the high-performance computing and research environments that connect the quantum system to Fugaku.",
            "That meant keeping executive leadership, international partners, and research scientists working from one roadmap, and retiring technical risk early so the infrastructure matched what the science actually demanded.",
          ],
        },
      ],
      tags: ["Quantum computing", "HPC", "Infrastructure architecture", "International program"],
      links: [
        { label: "RIKEN announcement", href: "https://www.riken.jp/en/news_pubs/news/2025/20250212_1/index.html" },
        { label: "Live Science coverage", href: "https://www.livescience.com/technology/computing/worlds-1st-hybrid-quantum-supercomputer-goes-online-in-japan" },
      ],
    },
    {
      slug: "teachengineering",
      title: "TeachEngineering.org",
      org: "University of Colorado Boulder",
      year: "2019–2023",
      category: "Digital Platforms",
      role: "Director of IT · Oversaw platform",
      summary:
        "A $3.8M NSF-funded digital library of free, standards-aligned K–12 engineering curriculum, reaching more than 4 million users a year.",
      impact: [
        "4M+ annual users",
        "$3.8M in NSF funding",
        "Cloud-native platform with analytics for data-driven decisions",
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
            "As Director of IT for the college, I oversaw the platform and moved it onto cloud-native infrastructure, with analytics that informed how the library grew. TeachEngineering later moved to the National Center for Women & Information Technology (NCWIT) in February 2024.",
          ],
        },
      ],
      tags: ["EdTech", "Digital library", "K–12", "Open access"],
      links: [{ label: "TeachEngineering.org", href: "https://www.teachengineering.org" }],
    },
  ] satisfies Project[],

  /** Industry conferences attended, newest first. */
  conferences: [
    { name: "AWS re:Invent", host: "Amazon Web Services", date: "2026", location: "Las Vegas, NV", focus: "Cloud, HPC, and AI infrastructure" },
    { name: "Knowledge 2025", host: "ServiceNow", date: "May 2025", location: "Las Vegas, NV", focus: "Enterprise service management and AI workflows" },
    { name: "Gartner IT Symposium/Xpo", host: "Gartner", date: "Oct 2023", location: "Orlando, FL", focus: "CIO strategy and IT leadership" },
  ],

  skills: [
    {
      group: "Leadership",
      items: ["Executive strategy", "Global team building", "PMO founding", "Budget ownership", "Contract negotiation", "Stakeholder alignment"],
    },
    {
      group: "Technology",
      items: ["High-performance computing", "Operational AI", "Laboratory automation", "Hybrid & cloud (Azure, Nutanix)", "SD-WAN & edge", "Identity & access management", "Data & analytics"],
    },
    {
      group: "Governance",
      items: ["CUI & PII protection", "PTI", "CIP", "CIS & ISO", "GDPR", "FERPA", "PCI DSS", "ITIL v4"],
    },
  ],
};

export const categories = ["All", ...Array.from(new Set(profile.projects.map((p) => p.category)))] as const;
