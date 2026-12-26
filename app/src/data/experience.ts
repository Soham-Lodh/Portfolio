export interface ExperienceRole {
  title: string;
  start: string;
  /** A null end date marks this role as ongoing, independently of other roles. */
  end: string | null;
  highlights: [string, ...string[]];
  skills: string[];
}

export interface ExperienceItem {
  company: string;
  location: string;
  /** Most recent first. Each role owns its work and skills. */
  roles: [ExperienceRole, ...ExperienceRole[]];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: "Coding Ninjas KIIT Chapter",
    location: "Bhubaneswar, India",
    roles: [
      {
        title: "Lead of Web Development",
        start: "Sep 2026",
        end: null,
        highlights: [
          "Lead the web team on chapter projects and technical events.",
          "Break projects into tasks, assign responsibilities and coordinate development.",
          "Mentor junior developers by working through coding problems with them.",
        ],
        skills: ["Team leadership", "Project planning", "Mentoring"],
      },
      {
        title: "Member – Web Development",
        start: "Aug 2025",
        end: "Sep 2026",
        highlights: [
          "Co-developed an event platform with live voting and real-time leaderboards.",
          "Built a secure quiz platform with timed sessions and randomized questions.",
          "Designed a project management system with four access levels and documented its API and permissions.",
        ],
        skills: ["Next.js", "Hono", "Prisma", "MongoDB", "TypeScript", "NextAuth"],
      },
    ],
  },
  {
    company: "National Service Scheme (NSS)",
    location: "Bhubaneswar, India",
    roles: [
      {
        title: "Member of Tech Team",
        start: "Jul 2026",
        end: null,
        highlights: [
          "Helped build role-based access controls for managing NSS domains, members and events.",
          "Built a Google Apps Script queue to schedule and send bulk emails.",
          "Designed the recruitment site and built a secure platform for scoring candidates against a points-based rubric.",
        ],
        skills: ["Google Apps Script", "RBAC", "Web Development", "Email Automation"],
      },
      {
        title: "Student Volunteer",
        start: "Sep 2025",
        end: null,
        highlights: [
          "Take part in community service drives and social welfare events.",
          "Help organize awareness campaigns with other volunteers.",
        ],
        skills: ["Community service", "Event coordination"],
      },
    ],
  },
  {
    company: "GirlScript Summer of Code",
    location: "Remote",
    roles: [
      {
        title: "Open Source Contributor",
        start: "Jul 2025",
        end: "Oct 2025",
        highlights: [
          "Implemented OTP login, JWT sessions, Google OAuth and password recovery in React and Express.",
          "Reproduced production bugs from logs and submitted backend fixes that were merged into the main branch.",
          "Collaborated with remote contributors through Git branches and pull request reviews.",
        ],
        skills: ["React", "Express", "JWT", "OAuth", "Git"],
      },
    ],
  },
];
