import React, { useState, useEffect } from "react";
import {
  Menu,
  X,
  Download,
  Github,
  Linkedin,
  Mail,
  Loader2,
  Check,
} from "lucide-react";
import { SiLeetcode } from "react-icons/si";
import { motion, AnimatePresence } from "motion/react";

import CursorEffects from "./components/CursorEffects";
import SkillSection from "./components/Skills";
import { contactAPI, type Project } from "./api";
import SpotlightCard from "./components/SpotlightCard";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Education from "./components/Education";
import "../index.css";
import { signaturePath } from "./signature";
import LoadingScreen from "./components/LoadingScreen";

const ParticleCanvas = React.lazy(() => import("./components/ParticleCanvas"));

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Certifications", href: "#certifications" },
  { label: "Contact", href: "#contact" },
];

const EXPERIENCE = [
  {
    role: "Technical Member – Web Development",
    company: "Coding Ninjas KIIT Chapter",
    location: "Bhubaneswar, India",
    period: "Aug 2025 – Present",
    bullets: [
      "Engineered a full-stack event management platform (Next.js + Hono + Prisma + MongoDB) enabling participant registration, JWT-authenticated judge workflows, live audience voting, and real-time leaderboard aggregating judge and audience scores simultaneously",
      "Implemented a secure quiz platform with tab-switch detection, session tracking, and timed execution, dynamically serving randomized question sets from a MongoDB-backed question bank",
      "Designed and developed a Project Management System (Next.js + NextAuth + MongoDB) supporting Admin, Domain Lead, Project Lead, and Member roles with project lifecycle management, membership workflows, and announcement systems",
      "Built scalable REST APIs and responsive interfaces supporting concurrent multi-user interactions across all platforms",
    ],
    tech: ["Next.js", "Hono", "Prisma", "MongoDB", "TypeScript", "NextAuth"],
  },
  {
    role: "Open Source Contributor",
    company: "GirlScript Summer of Code",
    location: "Remote",
    period: "Jul 2025 – Oct 2025",
    bullets: [
      "Engineered secure authentication modules integrating OTP login, JWT sessions, Google OAuth, and password recovery workflows using React and Express",
      "Diagnosed and resolved production-level issues; contributed backend improvements adopted into the main codebase",
      "Collaborated with distributed contributors using Git branching workflows and pull request reviews",
    ],
    tech: ["React", "Express", "JWT", "OAuth", "Git"],
  },
];

const EDUCATION = [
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

const CERTIFICATIONS = [
  {
    name: "Classify Images with TensorFlow on Google Cloud",
    issuer: "Google",
    year: "2025",
    url: "/classify-images-with-tensorflow-on-google-cloud.png",
  },
  {
    name: "DSA in Python",
    issuer: "NPTEL",
    year: "2025",
    url: "/Programming, Data Structures And Algorithms Using Python.pdf",
  },
  {
    name: "Postman API Student Expert",
    issuer: "Postman",
    year: "2025",
    url: "./Postman - Postman API Fundamentals Student Expert.jpg",
  },
  {
    name: "GirlScript Summer of Code",
    issuer: "Open Source Contributor",
    year: "2025",
    url: "/GSSoC'25.jpg",
  },
  {
    name: "Master Machine Learning for Data Science & AI",
    issuer: "Codebasics",
    year: "2026",
    url: "/Codebasics ML Course.jpg",
  },
];

function Signature() {
  return (
    <svg className="brand-mark" viewBox="-60 -4 306 114" aria-label="Soham Lodh" role="img">
      <path d={signaturePath} fill="currentColor" fillRule="evenodd"
        stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

// Navbar Component
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = NAV_LINKS.map((link) => link.href.replace("#", ""));
      for (const section of sections) {
        const elem = document.getElementById(section);
        if (elem) {
          const rect = elem.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) {
            setActiveSection(section);
          }
        }
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const handleNavClick = () => {
    setIsOpen(false);
  };
  return (
    <nav
      className={`fixed inset-x-0 top-0 z-[4999] h-14 border-b backdrop-blur-xl transition-colors duration-300 md:h-16 ${scrolled || isOpen ? "border-charcoal/90 bg-graphite/95" : "border-silver/10 bg-graphite/70"}`}
    >
      {" "}
      <div className="h-full max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
        {" "}
        {/* Logo */}{" "}
        <a
          href="#"
          aria-label="Soham Lodh home"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}
          className="flex items-center gap-3 cursor-pointer"
        >
          <Signature />
        </a>
        {/* Desktop Nav */}{" "}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8">
          {" "}
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={handleNavClick}
              className={`text-lg transition-colors duration-200 relative ${activeSection === link.href.replace("#", "") ? "text-accent" : "text-silver hover:text-accent"}`}
            >
              {" "}
              {link.label}{" "}
              {activeSection === link.href.replace("#", "") && (
                <motion.div
                  className="absolute bottom-[-4px] left-0 h-0.5 bg-accent rounded-full"
                  layoutId="activeLink"
                  transition={{ duration: 0.3 }}
                  style={{ width: "100%" }}
                />
              )}{" "}
            </a>
          ))}{" "}
        </div>{" "}
        {/* CTA */}{" "}
        <div className="hidden lg:flex">
          {" "}
          <a
            href="#contact"
            className="px-5 py-2 rounded-full text-accent text-sm font-medium border border-accent/35 hover:bg-accent hover:text-obsidian transition-all duration-200"
          >
            {" "}
            Hire Me{" "}
          </a>{" "}
        </div>{" "}
        {/* Mobile Button */}{" "}
        <button
          className="relative z-50 grid h-11 w-11 place-items-center text-pearl lg:hidden"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Toggle menu"}
        >
          {" "}
          <span key={isOpen ? "close" : "menu"} className="icon-swap">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </span>
        </button>{" "}
      </div>{" "}
      {/* Mobile Menu */}{" "}
      <AnimatePresence>
        {" "}
        {isOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 w-full h-dvh z-40 flex flex-col items-center justify-start overflow-y-auto gap-6 py-16 sm:gap-8 lg:hidden"
            style={{ backgroundColor: "var(--background)" }}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={handleNavClick}
                className="text-2xl text-silver hover:text-accent transition-colors"
              >
                {" "}
                {link.label}{" "}
              </a>
            ))}{" "}
            <a
              href="#contact"
              onClick={handleNavClick}
              className="mt-3 bg-accent text-obsidian px-8 py-3 rounded-lg text-lg font-semibold"
            >
              {" "}
              Hire Me{" "}
            </a>{" "}
          </motion.div>
        )}{" "}
      </AnimatePresence>{" "}
    </nav>
  );
};

// Hero Section
const Hero = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className="hero relative flex min-h-dvh w-full items-center justify-center px-5 pb-12 pt-24">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="relative z-10 w-full max-w-4xl text-center"
      >
        <motion.div
          variants={itemVariants}
          className="inline-block rounded-full border border-lavender/20 bg-graphite/90 px-4 py-2 text-xs font-medium tracking-wide text-lavender sm:text-sm"
        >
          B.Tech CSE (AI &amp; ML) · KIIT · CGPA 9.31
        </motion.div>
        <motion.h1 variants={itemVariants} className="hero-name">
          Soham <span>Lodh</span>
        </motion.h1>
        <motion.p variants={itemVariants} className="hero-role">
          ML Engineer &amp; Full-Stack Developer
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="mx-auto mb-8 max-w-[58ch] text-balance text-lg leading-relaxed text-silver md:text-[17px]"
        >
          I build end-to-end systems — from optimized ML pipelines with
          production-grade inference APIs to scalable full-stack web
          applications.
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="hero-actions mx-auto mb-8 flex max-w-sm flex-col flex-wrap justify-center gap-3 sm:max-w-none sm:flex-row"
        >
          <a
            href="#projects"
            className="bg-accent text-obsidian hover:bg-lavender"
          >
            View Projects
          </a>
          <a
            href="/resume.pdf"
            download
            className="border border-silver/15 bg-graphite text-pearl hover:bg-elevated"
          >
            <Download size={17} strokeWidth={2.35} /> Download Resume
          </a>
          <a
            href="#contact"
            className="border border-accent/30 text-accent hover:bg-accent/10"
          >
            Contact Me
          </a>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="flex gap-4 justify-center"
        >
          <a
            href="https://github.com/Soham-Lodh"
            target="_blank"
            rel="noopener noreferrer"
            className="social-link liquid-glass"
          >
            <Github size={20} aria-label="GitHub" />
          </a>
          <a
            href="https://linkedin.com/in/soham-lodh"
            target="_blank"
            rel="noopener noreferrer"
            className="social-link liquid-glass"
          >
            <Linkedin size={20} aria-label="LinkedIn" />
          </a>
          <a
            href="https://leetcode.com/u/sohamlodh/"
            target="_blank"
            rel="noopener noreferrer"
            className="social-link liquid-glass"
          >
            <SiLeetcode size={20} aria-label="LeetCode" />
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
};

// About Section
const About = () => {
  const [liveProjectsCount, setLiveProjectsCount] = useState<number | null>(
    null,
  );

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_API_BASE_URL || "https://portfolio.soham-lodh.deno.net/api";
        const response = await fetch(`${apiBaseUrl}/user/stats`);
        if (response.ok) {
          const data = await response.json();
          setLiveProjectsCount(data.stats.liveProjects);
        } else {
          setLiveProjectsCount(0);
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
        setLiveProjectsCount(0);
      }
    };

    fetchStats();
  }, []);

  return (
    <section
      id="about"
      className="py-20 md:py-32 px-4 md:px-8 max-w-7xl mx-auto bg-transparent"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="text-xs text-accent uppercase tracking-widest font-semibold mb-4"
      >
        // ABOUT ME
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
        {/* Left Column */}
        <div className="lg:col-span-2">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            className="text-4xl md:text-5xl font-bold text-pearl mb-8"
          >
            Who I{" "}
            <span className="text-lavender font-playfair italic">Am</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="text-silver text-lg leading-relaxed mb-6"
          >
            I'm a passionate developer bridging the gap between machine learning
            and full-stack development. With a strong foundation in AI/ML from
            KIIT University, I've built production-grade systems that combine
            intelligent algorithms with beautiful, scalable interfaces.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.1 }}
            className="text-silver text-lg leading-relaxed"
          >
            My expertise spans from training and deploying ML models to
            architecting robust backend systems and crafting responsive
            frontends. I'm driven by the challenge of solving complex problems
            and delivering solutions that make an impact.
          </motion.p>

          <div className="grid grid-cols-2 gap-6 mt-10">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              className="liquid-glass rounded-2xl p-5 sm:p-6"
            >
              <p className="text-[26px] font-bold tracking-tight text-accent">
                9.31
              </p>
              <p className="text-silver text-xs mt-2">CGPA</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.1 }}
              className="liquid-glass rounded-2xl p-5 sm:p-6"
            >
              <p className="text-[26px] font-bold tracking-tight text-accent">
                {liveProjectsCount !== null
                  ? `${liveProjectsCount}`
                  : "Loading..."}
              </p>
              <p className="text-silver text-xs mt-2">Live Projects</p>
            </motion.div>
          </div>
        </div>

        {/* Right Column - Code Block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="liquid-glass min-w-0 break-words rounded-2xl p-5 font-mono text-sm sm:p-6"
        >
          <div className="text-silver mb-4">
            <span>&gt;</span> soham.getCurrentStatus()
          </div>
          <div className="space-y-2">
            <div className="text-silver">{"{"}</div>
            <div className="text-silver ml-4">
              role:{" "}
              <span className="text-accent">
                "ML Engineer & Full-Stack Dev"
              </span>
              ,
            </div>
            <div className="text-silver ml-4">
              university:{" "}
              <span className="text-accent">"KIIT University"</span>,
            </div>
            <div className="text-silver ml-4">
              cgpa: <span className="text-accent">9.31</span>,
            </div>
            <div className="text-silver ml-4">
              seeking:{" "}
              <span className="text-accent">
                "Internship Opportunities"
              </span>
              ,
            </div>
            <div className="text-silver ml-4">
              domains: [<span className="text-accent">"ML Systems"</span>,{" "}
              <span className="text-accent">"Backend"</span>,{" "}
              <span className="text-accent">"Full-Stack"</span>],
            </div>
            <div className="text-silver ml-4">
              status: <span className="text-accent">"Open to works"</span>
            </div>
            <div className="text-silver">{"}"}</div>
            <div className="text-silver mt-4 blink-cursor">_</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Skills Section
const Skills = () => <SkillSection />;

// Certifications Section
const Certifications = () => {
  return (
    <section
      id="certifications"
      className="py-20 md:py-32 px-4 md:px-8 max-w-7xl mx-auto bg-transparent"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="text-xs text-accent uppercase tracking-widest font-semibold mb-4"
      >
        // CREDENTIALS
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        className="text-4xl md:text-5xl font-bold text-pearl mb-12"
      >
        Certifications
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CERTIFICATIONS.map((cert) => (
          <SpotlightCard key={cert.url} reveal className="certificate-card">
            <a
              href={cert.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col"
            >
              <div className="card-meta">
                <span>{cert.issuer}</span>
                <span className="card-separator" aria-hidden="true" />
                <span className="card-index">{cert.year}</span>
              </div>
              <h3 className="card-heading mb-5 mt-4">{cert.name}</h3>
              <span className="card-link mt-auto self-start">Verify Certificate</span>
            </a>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
};

// Contact Section
const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      await contactAPI.send(formData);
      setStatus("success");
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setStatus("idle"), 3000);
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(
        error.response?.data?.message || "Failed to send message",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 md:py-32 px-4 md:px-8 max-w-7xl mx-auto bg-transparent"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="text-xs text-accent uppercase tracking-widest font-semibold mb-4"
      >
        // LET'S BUILD SOMETHING
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        className="text-4xl md:text-5xl font-bold text-pearl mb-12"
      >
        Let's Build Something
      </motion.h2>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Left Column */}
        <div>
          <motion.p
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="text-xl text-silver mb-8 leading-relaxed max-w-sm"
          >
            Open to internship opportunities in ML engineering, backend
            development, or full-stack roles.
          </motion.p>

          <div className="space-y-4">
            {[
              {
                icon: Mail,
                label: "Email",
                value: "sohamlodh06@gmail.com",
                href: "mailto:",
              },
              {
                icon: Github,
                label: "GitHub",
                value: "github.com/Soham-Lodh",
                href: "https://github.com/Soham-Lodh",
              },
              {
                icon: Linkedin,
                label: "LinkedIn",
                value: "linkedin.com/in/soham-lodh",
                href: "https://linkedin.com/in/soham-lodh",
              },
              {
                icon: SiLeetcode,
                label: "LeetCode",
                value: "leetcode.com/u/sohamlodh",
                href: "https://leetcode.com/u/sohamlodh/",
              },
            ].map(({ icon: Icon, label, value, href }, i) => (
              <motion.a
                key={label}
                href={href === "mailto:" ? `${href}${value}` : href}
                target={href !== "mailto:" ? "_blank" : undefined}
                rel={href !== "mailto:" ? "noopener noreferrer" : undefined}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 group"
              >
                <div className="liquid-glass shrink-0 w-9 h-9 rounded-full flex items-center justify-center group-hover:text-accent transition-colors">
                  <Icon
                    size={18}
                    className="text-silver group-hover:text-accent"
                  />
                </div>
                <span className="min-w-0 break-words text-silver group-hover:text-accent transition-colors">
                  {value}
                </span>
              </motion.a>
            ))}
          </div>
        </div>

        {/* Right Column - Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="contact-panel liquid-glass"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              required
              aria-label="Your name"
              className="contact-field"
            />
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={formData.email}
              onChange={handleChange}
              required
              aria-label="Your email"
              className="contact-field"
            />
            <textarea
              name="message"
              placeholder="Your Message"
              value={formData.message}
              onChange={handleChange}
              required
              aria-label="Your message"
              className="contact-field min-h-32 resize-y"
            />
            {errorMessage && status === "error" && (
              <p className="text-accent text-sm">{errorMessage}</p>
            )}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className={`w-full py-3 font-semibold text-lg transition-colors flex items-center justify-center gap-2 ${
                status === "success"
                  ? "bg-lavender text-obsidian"
                  : "bg-accent text-obsidian hover:bg-lavender"
              }`}
            >
              {loading ? (
                <>
                  <span className="icon-swap"><Loader2 size={20} strokeWidth={2.4} className="motion-safe:animate-spin" /></span>
                  Sending...
                </>
              ) : status === "success" ? (
                <>
                  <span key="sent" className="icon-swap"><Check size={20} strokeWidth={2.5} /></span>
                  Message Sent!
                </>
              ) : (
                "Send Message"
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer
      className="relative w-full border-t border-silver/15 bg-graphite/50 px-4 py-12 md:px-8 md:py-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Left */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Signature />
            </div>
            <p className="text-silver text-lg">
              ML Engineer & Full-Stack Developer
            </p>
            <p className="text-silver text-sm">
              Building production-grade systems, one commit at a time.
            </p>
          </div>

          {/* Center */}
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-silver text-lg hover:text-accent transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right */}
          <div className="flex gap-4 justify-end">
            <a
              href="mailto:sohamlodh06@gmail.com"
              className="social-link liquid-glass"
            >
              <Mail size={18} aria-label="Email" />
            </a>
            <a
              href="https://github.com/Soham-Lodh"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link liquid-glass"
            >
              <Github size={18} aria-label="GitHub" />
            </a>
            <a
              href="https://linkedin.com/in/soham-lodh"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link liquid-glass"
            >
              <Linkedin size={18} aria-label="LinkedIn" />
            </a>
            <a
              href="https://leetcode.com/u/sohamlodh/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link liquid-glass"
            >
              <SiLeetcode size={20} aria-label="LeetCode" />
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="border-t border-silver/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <p className="text-silver text-sm">
            © 2025 Soham Lodh. Built with React & TypeScript.
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent pulse-dot" />
            <p className="text-accent text-sm font-semibold">
              Open to Internships
            </p>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};

// ============= MAIN APP COMPONENT =============
export default function App({ initialProjects }: { initialProjects?: Project[] }) {
  const [showLoading, setShowLoading] = useState(true);
  const finishIntro = React.useCallback(() => setShowLoading(false), []);

  return (
    <div className="relative isolate w-full bg-transparent">
      {!showLoading && (
        <React.Suspense fallback={null}>
          <ParticleCanvas />
        </React.Suspense>
      )}
      <CursorEffects active={!showLoading} />
      {showLoading && <LoadingScreen onLoadingComplete={finishIntro} />}
      <div id="portfolio" className="relative">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects initialProjects={initialProjects} />
          <Experience items={EXPERIENCE} />
          <Education items={EDUCATION} />
          <Certifications />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  );
}