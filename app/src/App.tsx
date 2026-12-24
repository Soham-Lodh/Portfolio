import React, { useState, useEffect } from "react";
import {
  Menu,
  X,
  Download,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";
import { SiLeetcode } from "react-icons/si";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import { ActionLabel, useAction } from "./components/ActionFeedback";
import EmailOptions, { openEmailOptions } from "./components/EmailOptions";
import CursorEffects from "./components/CursorEffects";
import SkillSection from "./components/Skills";
import { contactAPI, type Project } from "./api";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Education from "./components/Education";
import "../index.css";
import "./components/gleam.css";
import { signaturePath } from "./signature";
import SkeletonHandoff from "./components/SkeletonHandoff";
import ParticleCanvas from "./components/ParticleCanvas";
import LoadingScreen from "./components/LoadingScreen";
import Certifications from "./components/Certifications";
import {
  NAV_LINKS,
  EXPERIENCE,
  EDUCATION,
  CONTACT_LINKS,
  SOCIAL_LINKS,
} from "./data/portfolio";

const CONTACT_ICONS: Record<
  string,
  React.ComponentType<{ size?: number | string; className?: string }>
> = {
  Email: Mail,
  GitHub: Github,
  LinkedIn: Linkedin,
  LeetCode: SiLeetcode,
};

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
    const sections = NAV_LINKS.map((link) => ({
      id: link.href.replace("#", ""),
      el: document.getElementById(link.href.replace("#", "")),
    }));
    let frame = 0;
    const measure = () => {
      frame = 0;
      setScrolled((was) => {
        const now = window.scrollY > 50;
        return now === was ? was : now;
      });
      for (const { id, el } of sections) {
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) {
          setActiveSection((was) => (was === id ? was : id));
          return;
        }
      }
    };
    // One measurement per animation frame, and state only changes on a real switch.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  const handleNavClick = () => {
    setIsOpen(false);
  };
  return (
    <nav
      aria-label="Primary"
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
              aria-current={
                activeSection === link.href.replace("#", "")
                  ? "location"
                  : undefined
              }
              className={`text-lg transition-colors duration-200 relative ${activeSection === link.href.replace("#", "") ? "text-accent" : "text-silver hover:text-accent"}`}
            >
              {" "}
              {link.label}{" "}
              {activeSection === link.href.replace("#", "") && (
                <motion.div
                  className="absolute bottom-[-4px] left-0 h-0.5 bg-infrared rounded-full"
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
            className="gleam px-5 text-sm"
          >
            Connect with Me
          </a>{" "}
        </div>{" "}
        {/* Mobile Button */}{" "}
        <button
          className="gleam gleam-icon z-50 lg:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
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
            id="mobile-menu"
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
              className="gleam gleam-solid mt-3 px-8 py-3 text-lg"
            >
              Connect with Me
            </a>{" "}
          </motion.div>
        )}{" "}
      </AnimatePresence>{" "}
    </nav>
  );
};

function ResumeLink() {
  const download = useAction();
  return (
    <a
      href="/resume.pdf"
      download
      className="gleam sm:min-w-[210px]"
      data-state={download.state}
      aria-busy={download.pending}
      aria-disabled={download.pending}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const href = event.currentTarget.href;
        void download.run(async signal => {
          const response = await fetch(href, { signal });
          if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) {
            throw new Error("Resume unavailable");
          }
          return response.blob();
        }, file => {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(file);
          link.download = "Soham-Lodh-Resume.pdf";
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        });
      }}
    >
      <ActionLabel state={download.state} pending="Preparing PDF…" success="Download started" retry="Retry download">
        <Download size={17} strokeWidth={2.35} aria-hidden="true" /> Download Resume
      </ActionLabel>
    </a>
  );
}

// Hero Section
const Hero = () => {
  const step = (order: number) => ({ "--d": order }) as React.CSSProperties;

  return (
    <section className="relative flex min-h-dvh w-full items-center justify-center px-5 pb-12 pt-24">
      <div className="relative z-10 w-full max-w-4xl text-center">
        <div
          style={step(0)}
          className="hero-in inline-block rounded-full border border-palladium/20 bg-graphite/90 px-4 py-2 text-xs font-medium tracking-wide text-palladium sm:text-sm"
        >
          B.Tech CSE (AI &amp; ML) · KIIT · CGPA 9.31
        </div>
        <h1 style={step(1)} className="hero-name hero-in">
          Soham <span>Lodh</span>
        </h1>
        <p style={step(2)} className="hero-role hero-in">
          ML Engineer &amp; Full-Stack Developer
        </p>

        <p
          style={step(3)}
          className="hero-in mx-auto mb-8 max-w-[58ch] text-balance text-lg leading-relaxed text-silver md:text-[17px]"
        >
          I build end-to-end systems — from optimized ML pipelines with
          production-grade inference APIs to scalable full-stack web
          applications.
        </p>

        <div
          style={step(4)}
          className="hero-actions hero-in mx-auto mb-8 flex max-w-sm flex-col flex-wrap justify-center gap-3 sm:max-w-none sm:flex-row"
        >
          <a
            href="#projects"
            className="gleam gleam-solid"
          >
            View Projects
          </a>
          <ResumeLink />
          <a
            href="#contact"
            className="gleam"
          >
            Contact Me
          </a>
        </div>

        <div style={step(5)} className="hero-in flex gap-4 justify-center">
          {SOCIAL_LINKS.map((link) => {
            const Icon = CONTACT_ICONS[link.label];
            return (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="gleam gleam-icon"
              >
                <Icon size={20} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// About Section
const About = ({ liveProjects }: { liveProjects: number | null }) => {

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
            <span className="text-palladium font-playfair italic">Am</span>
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
                <SkeletonHandoff
                  inline
                  loading={liveProjects === null}
                  placeholder={<span className="skeleton-bar block h-[0.78em] w-full rounded" aria-hidden="true" />}
                >
                  {liveProjects}
                </SkeletonHandoff>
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

// Contact Section
const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const submission = useAction();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (!submission.pending && submission.state !== "idle") submission.reset();
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void submission.run(
      signal => contactAPI.send(formData, signal),
      () => setFormData({ name: "", email: "", message: "" }),
    );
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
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
            {CONTACT_LINKS.map(({ label, value, href, external }, i) => {
              const Icon = CONTACT_ICONS[label];
              return (
                <motion.a
                  key={label}
                  href={href}
                  onClick={label === "Email" ? openEmailOptions : undefined}
                  aria-haspopup={label === "Email" ? "dialog" : undefined}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex min-h-11 items-center gap-4 group"
                >
                  <div className="gleam gleam-icon">
                    <Icon
                      size={18}
                      className="text-silver group-hover:text-accent"
                    />
                  </div>
                  <span className="min-w-0 break-words text-silver group-hover:text-accent transition-colors">
                    {value}
                  </span>
                </motion.a>
              );
            })}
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
              minLength={2}
              maxLength={100}
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              readOnly={submission.pending}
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
              readOnly={submission.pending}
              required
              aria-label="Your email"
              className="contact-field"
            />
            <textarea
              name="message"
              minLength={10}
              maxLength={5000}
              placeholder="Your Message"
              value={formData.message}
              onChange={handleChange}
              readOnly={submission.pending}
              required
              aria-label="Your message"
              className="contact-field min-h-32 resize-y"
            />
            {submission.error && (
              <p role="alert" className="text-accent text-sm">{submission.error}</p>
            )}
            <button
              type="submit"
              disabled={submission.pending}
              aria-busy={submission.pending}
              data-state={submission.state}
              className="gleam gleam-solid w-full min-h-12 py-3 text-lg"
            >
              <ActionLabel state={submission.state} pending="Sending…" success="Message sent" retry="Try again">
                Send Message
              </ActionLabel>
            </button>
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
            {CONTACT_LINKS.map(({ label, href, external }) => {
              const Icon = CONTACT_ICONS[label];
              return (
                <a
                  key={label}
                  href={href}
                  onClick={label === "Email" ? openEmailOptions : undefined}
                  aria-haspopup={label === "Email" ? "dialog" : undefined}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="gleam gleam-icon"
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              );
            })}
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
  const reduced = useReducedMotion() ?? false;
  const [liveProjects, setLiveProjects] = useState<number | null>(
    initialProjects
      ? initialProjects.filter((project) => Boolean(project.liveLink)).length
      : null,
  );
  const handleProjects = React.useCallback((list: Project[]) => {
    setLiveProjects(list.filter((project) => Boolean(project.liveLink)).length);
  }, []);
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div className="relative isolate w-full bg-transparent">
      <ParticleCanvas active={!showLoading} reduced={reduced} />
      {finePointer && !reduced && <CursorEffects active={!showLoading} />}
      {showLoading && <LoadingScreen onLoadingComplete={finishIntro} />}
      <div id="portfolio" className="relative">
        <Navbar />
        <main>
          <Hero />
          <About liveProjects={liveProjects} />
          <Skills />
          <Projects
            initialProjects={initialProjects}
            onProjectsChange={handleProjects}
          />
          <Experience items={EXPERIENCE} />
          <Education items={EDUCATION} />
          <Certifications />
          <Contact />
        </main>
        <Footer />
        <EmailOptions />
      </div>
    </div>
  );
}
