export interface NavLink {
  label: string;
  href: string;
}

export interface ExperienceRole {
  role: string;
  period: string;
}

export interface ExperienceItem {
  company: string;
  location: string;
  roles: ExperienceRole[];
  /** One shared brief for every role in the organization. */
  brief: string[];
  tech: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
  cgpa?: number;
  percentage?: number;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  year: string;
  url: string;
}

export interface ContactLink {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Certifications", href: "#certifications" },
  { label: "Contact", href: "#contact" },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: "Coding Ninjas KIIT Chapter",
    location: "Bhubaneswar, India",
    roles: [
      { role: "Member – Web Development", period: "Aug 2025 – Sep 2026" },
      { role: "Lead of Web Development", period: "Sep 2026 – Present" },
    ],
    brief: [
      "Led and guided the web development team across multiple projects and technical events, fostering collaboration, ownership, and effective teamwork",
      "Mentored junior developers through hands-on guidance, technical discussions, and problem-solving, accelerating their learning and project development",
      "Collaborated with team members to build and deliver an event management platform with live voting and leaderboards, a secure quiz platform, and a role-based project management system",
      "Coordinated project planning, task delegation, and technical execution while encouraging knowledge sharing, innovation, and collective growth",
    ],
    tech: ["Next.js", "Hono", "Prisma", "MongoDB", "TypeScript", "NextAuth"],
  },
  {
    company: "National Service Scheme (NSS)",
    location: "Bhubaneswar, India",
    roles: [
      { role: "Student Volunteer", period: "Sep 2025 – Present" },
      { role: "Member of Tech Team", period: "Jul 2026 – Present" },
    ],
    brief: [
      "Actively participated in social welfare events, awareness campaigns, and community service drives, contributing to societal betterment and community development",
      "Collaborated with fellow volunteers in organizing and executing social initiatives, fostering teamwork and collective responsibility",
      "Contributed to developing a role-based access control (RBAC) system for efficient domain, member, and event management",
      "Developed an automated, queue-based mass mailing system using Google Apps Script, enabling scheduled bulk email delivery",
      "Designed the recruitment website and implemented a large-scale recruitment platform with robust security mechanisms, structured candidate evaluation, and a point-based scoring system",
    ],
    tech: ["Google Apps Script", "RBAC", "Web Development", "Email Automation"],
  },
  {
    company: "GirlScript Summer of Code",
    location: "Remote",
    roles: [{ role: "Open Source Contributor", period: "Jul 2025 – Oct 2025" }],
    brief: [
      "Engineered secure authentication modules integrating OTP login, JWT sessions, Google OAuth, and password recovery workflows using React and Express",
      "Diagnosed and resolved production-level issues; contributed backend improvements adopted into the main codebase",
      "Collaborated with distributed contributors using Git branching workflows and pull request reviews",
    ],
    tech: ["React", "Express", "JWT", "OAuth", "Git"],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: "KIIT University",
    degree: "B.Tech, Computer Science Engineering (AI & ML)",
    year: "2024 – 2028",
    cgpa: 9.31,
  },
  {
    institution: "Aditya Academy Senior Secondary",
    degree: "Class XII (CBSE)",
    year: "2024",
    percentage: 85,
  },
  {
    institution: "Aditya Academy",
    degree: "Class X (CBSE)",
    year: "2022",
    percentage: 85.66,
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: "DSA in Python",
    issuer: "NPTEL",
    year: "Apr 2025",
    url: "/Programming, Data Structures And Algorithms Using Python.jpg",
  },
  {
    name: "Postman API Student Expert",
    issuer: "Postman",
    year: "Aug 2025",
    url: "/Postman - Postman API Fundamentals Student Expert.jpg",
  },
  {
    name: "Classify Images with TensorFlow on Google Cloud",
    issuer: "Google",
    year: "Nov 2025",
    url: "/classify-images-with-tensorflow-on-google-cloud.jpg",
  },
  {
    name: "Open Source Contribution",
    issuer: "GirlScript Summer of Code",
    year: "Nov 2025",
    url: "/GSSoC'25.jpg",
  },
  {
    name: "2nd Position at Kaun Banega Codepati Hackathon",
    issuer: "Kinetex Lab KIIT and Notion",
    year: "Oct 2026",
    url: "/KBC.jpg",
  },
];

export const CONTACT_LINKS: ContactLink[] = [
  {
    label: "Email",
    value: "sohamlodh06@gmail.com",
    href: "mailto:sohamlodh06@gmail.com",
  },
  {
    label: "GitHub",
    value: "github.com/Soham-Lodh",
    href: "https://github.com/Soham-Lodh",
    external: true,
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/soham-lodh",
    href: "https://linkedin.com/in/soham-lodh",
    external: true,
  },
  {
    label: "LeetCode",
    value: "leetcode.com/u/sohamlodh",
    href: "https://leetcode.com/u/sohamlodh/",
    external: true,
  },
];

export const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/Soham-Lodh",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/soham-lodh",
  },
  {
    label: "LeetCode",
    href: "https://leetcode.com/u/sohamlodh/",
  },
] as const;
