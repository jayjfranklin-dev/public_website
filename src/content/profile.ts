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
  role: "Director / Division Chief, Research Services Office · NIST",
  tagline:
    "I lead the computing, data, and AI infrastructure behind world-class science: from high-performance computing at NIST to a hybrid quantum–supercomputing system built with RIKEN.",

  about: [
    "I'm the Director and Division Chief of the Research Services Office in the Office of Information Systems Management at the National Institute of Standards and Technology (NIST). It's the institute's focal point for research IT. I oversee high-performance computing and laboratory automation, the Research Data and Computing Office, and Infrastructure Services, and lead the AI Enablement team that brings operational AI to the institute.",
    "Over 20+ years I've built technology organizations for scientific research and engineering institutions. At Quantinuum I was Global Head of IT and designed the architecture and infrastructure behind the world's first hybrid quantum supercomputer, a $50M program integrated with Japan's Fugaku. At CU Boulder's College of Engineering and Applied Science I ran IT for 11,000+ users and oversaw TeachEngineering.org, which reaches more than 4 million people a year.",
    "I'm a systems thinker. I look for strategies that line up today's work with tomorrow's goals, and I'm not satisfied by the status quo: real innovation usually gets stalled by what's comfortable. For more than a decade my focus has been impact, replacing operational stasis with ecosystems that are flexible, scalable, and aligned to the mission.",
  ],

  /** How J leads. Shown as cards under About. */
  principles: [
    {
      title: "Systems thinking",
      body: "Every decision sits inside a larger system. I design for where the organization needs to be in three years, not just next quarter.",
    },
    {
      title: "IT ahead of the mission",
      body: "Lasting partnerships with researchers, executives, and operations let me put technology in place before the need arrives.",
    },
    {
      title: "Lead with empathy",
      body: "Teams do their best work when they're mentored, trusted, and heard. I've grown teams from four to thirty on that principle.",
    },
    {
      title: "Impact over inertia",
      body: "I find energy in change. Doing more with limited resources is where the most creative engineering happens.",
    },
  ],

  stats: [
    { value: "20+", label: "years leading technology for science and engineering" },
    { value: "$50M", label: "hybrid quantum–supercomputing program delivered" },
    { value: "4M+", label: "annual users on TeachEngineering.org" },
  ],

  experience: [
    {
      role: "Director / Division Chief, Research Services Office",
      org: "National Institute of Standards and Technology (NIST) · Office of Information Systems Management",
      start: "May 2026",
      end: "Present",
      summary:
        "Lead the Research Services Office in NIST's Office of Information Systems Management (OISM), the institute's focal point for IT that advances research, and oversee the infrastructure that runs NIST's computing on both of its campuses.",
      highlights: [
        "Lead NIST's research IT programs: laboratory automation, scientific data transport and management, high-performance computing, scientific software, and research data dissemination",
        "Oversee the High-Performance Computing and Laboratory Automation team",
        "Oversee the Research Data and Computing Office, which supports cross-laboratory research computing and HPC, data governance, the NIST Public Data Repository, and communities of practice in HPC and AI",
        "Oversee Infrastructure Services: NIST's on- and off-premises cloud, servers, storage, backup and disaster recovery, and the on-premises computing facilities at both campuses",
        "Head the AI Enablement team, leading operational AI across the institute",
        "Connect researchers with OISM services and identify emerging technologies that can advance NIST's science",
      ],
    },
    {
      role: "Global Head of Information Technology",
      org: "Quantinuum",
      start: "Mar 2023",
      end: "Aug 2025",
      summary:
        "Led global IT strategy and operations across the US, EMEA, and APAC for a leading quantum computing company, driving a three-year roadmap that modernized infrastructure, security, and service delivery.",
      highlights: [
        "Designed the architecture and infrastructure for, and directed the $50M delivery of, the world's first hybrid quantum supercomputer, integrated with RIKEN's Fugaku",
        "Led a $22M global IT program with engineers, architects, and analysts across three regions",
        "Redesigned global hybrid cloud, SD-WAN, and edge infrastructure to segregate and secure production, development, and sensitive research environments",
        "Founded the IT PMO and grew the team from 11 to 30 in 14 months while cutting OPEX 15%",
        "Delivered $3M+ in annual savings through enterprise contract renegotiation and vendor consolidation",
        "Directed the compliance roadmap for PII, CUI, PTI, and CIP data against CIS, ISO, NIST, and GDPR in a national-security-sensitive setting",
        "Integrated AI-driven solutions into IT operations and designed a dedicated AI HPC environment",
        "Modernized service delivery with ITIL practices, ServiceNow, and device management (Jamf, Intune)",
        "Partnered with physics, software, and electrical engineering research groups, plus Finance, HR, Legal, and Security, to make IT a mission-critical enabler",
      ],
    },
    {
      role: "Director, Information Technology",
      org: "University of Colorado Boulder · College of Engineering and Applied Science",
      start: "2019",
      end: "Mar 2023",
      summary:
        "Directed IT strategy, budget, and operations for 11,000+ students, faculty, staff, and researchers, leading a multidisciplinary team of 15 across systems, software development, and engineering.",
      highlights: [
        "Designed and deployed an award-winning Azure Virtual Desktop platform for engineering education, used across four continents, with proprietary scaling algorithms that saved $300K",
        "Oversaw the $3.8M NSF-funded TeachEngineering.org, serving about 4M users a year",
        "Led a software engineering team building custom ASP.NET/C#/SQL ERP, point-of-sale, and digital signage systems that connected students to campus services",
        "Built and ran on-premises hyperconverged infrastructure (Nutanix) for 7,000 engineering students, faculty, and staff",
        "Brought in Power BI analytics, ITIL service management, and Atlassian tooling; kept the college compliant with FERPA and PCI DSS",
        "Recognized with the CU System-Wide Innovation & Efficiency Award, the College of Engineering Outstanding Staff Award, and a Chancellor's Employee of the Year nomination (2020–2021)",
      ],
    },
    {
      role: "Chief Technologist",
      org: "University of Colorado Boulder · College of Engineering and Applied Science",
      start: "2016",
      end: "2019",
      summary: "Set the college's technical architecture and data strategy, leading a team of nine across support, systems, and software development.",
      highlights: [
        "Designed multi-generation hybrid-cloud data center upgrades (Azure and Nutanix) with rigorous RTO/RPO standards: seven years with no unscheduled downtime",
        "Redesigned backup and disaster recovery with cloud-based redundancy and replication",
        "Led data lifecycle, ETL, and SQL architecture to enable Power BI analytics",
        "Introduced Agile practices and a transparent roadmap that moved IT from reactive service to proactive partner",
      ],
    },
    {
      role: "Manager, Information Technology",
      org: "University of Colorado Boulder · College of Engineering and Applied Science",
      start: "2012",
      end: "2016",
      summary: "Built the college's IT operation from the ground up, leading a team of four.",
      highlights: [
        "Created the core infrastructure, policies, and service practices that took the department to enterprise-grade operations",
        "Rolled out now business-critical services: Jira service desk, Confluence, self-service kiosks and point-of-sale tied into campus identity, digital signage, and monitoring",
        "Moved server infrastructure to a high-availability Hyper-V cluster; served as the Windows Server and Active Directory authority",
      ],
    },
    {
      role: "Earlier career",
      org: "Systems and network administration",
      start: "2003",
      end: "2012",
      summary: "Built the foundation in hands-on infrastructure and operations, in the private sector and with the Department of Defense.",
      highlights: [
        "Senior Systems and Network Administrator, Community Alternatives (2010–2012): led a physical-to-virtual migration and core systems overhaul across a four-site, multi-state enterprise",
        "Systems and Network Administrator, United BioSource Corporation (2008–2010)",
        "Consultant and Technical Advisor, C&M Crating (2005–2008)",
        "Lead Enterprise Service Desk Administrator, U.S. Army (2003), concurrent with undergraduate studies",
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
      role: "Director of IT · Designed & deployed",
      summary:
        "An award-winning Azure Virtual Desktop platform, built as a rapid COVID-19 response, that put more than 40 engineering applications in the cloud for students, faculty, and staff anywhere in the world.",
      impact: [
        "CU System-Wide Innovation & Efficiency Award (2020–2021)",
        "40+ licensed engineering applications, used across four continents",
        "$300K saved on initial investment through proprietary scaling algorithms",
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
            "I designed and deployed a cloud computing environment on Azure Virtual Desktop that delivers the college's engineering software catalog to any internet-connected device, at no cost to students, faculty, or staff. It launched for the fall 2020 semester.",
            "To keep it affordable, my team developed proprietary scaling algorithms that grow and shrink capacity with demand, saving $300K on the initial investment.",
          ],
        },
        {
          heading: "Why it mattered",
          body: [
            "The platform kept instruction moving through the disruption and outlasted it: remote access to specialized software became a standing part of how the college supports its community, with users on four continents. It earned a University of Colorado system-wide Innovation & Efficiency Award.",
          ],
        },
      ],
      tags: ["Azure Virtual Desktop", "Cloud", "Higher ed", "Crisis response"],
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
        "Integrated frontier technology with existing global infrastructure across many stakeholders",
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
    { name: "AWS re:Invent", host: "Amazon Web Services", date: "Dec 2026", location: "Las Vegas, NV", focus: "Cloud, HPC, and AI infrastructure" },
    { name: "Knowledge 2025", host: "ServiceNow", date: "May 2025", location: "Las Vegas, NV", focus: "Enterprise service management and AI workflows" },
    { name: "Gartner IT Symposium/Xpo", host: "Gartner", date: "Oct 2023", location: "Orlando, FL", focus: "CIO strategy and IT leadership" },
  ],

  skills: [
    {
      group: "Leadership",
      items: ["Executive strategy", "Global team building", "Mentorship", "PMO founding", "Budget ownership", "Contract negotiation", "Stakeholder alignment"],
    },
    {
      group: "Technology",
      items: ["High-performance computing", "Operational AI", "Laboratory automation", "Hybrid & cloud (Azure, Nutanix)", "SD-WAN & edge", "Identity & access management", "Data & analytics"],
    },
    {
      group: "Governance",
      items: ["CUI & PII protection", "PTI", "CIP", "CIS & ISO", "GDPR", "FERPA", "PCI DSS", "ITIL v4"],
    },
    {
      group: "Credentials",
      items: ["CISSP (in progress)", "ITIL v4 Foundations", "Nutanix NCP", "Azure Essentials", "Power BI Data Modeling", "DevOps Foundations"],
    },
  ],
};

export const categories = ["All", ...Array.from(new Set(profile.projects.map((p) => p.category)))] as const;
