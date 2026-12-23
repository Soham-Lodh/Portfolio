import React, { useState, useEffect } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Check,
} from "lucide-react";
import { SiLeetcode } from "react-icons/si";
import { motion, MotionConfig } from "motion/react";
import Skills from "./components/Skills";
import { contactAPI, type Project } from "./api";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Certifications from "./components/Certifications";
import Navigation, { MagneticLink } from "./components/Navigation";
import Sculpture from "./components/Sculpture";
import {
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

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="sky" aria-hidden="true" />
      <div className="wrap">
        <div className="intro">
          <a className="availability" href="#contact">
            <i />
            Open to internships
          </a>
          <h1>
            Soham <em>Lodh</em>
          </h1>
          <p className="role">
            ML Engineer <span>&amp;</span> Full-Stack Developer
          </p>
          <p className="pitch">
            I build web apps and machine learning systems, from healthcare
            booking platforms to models that predict credit risk.
          </p>
          <div className="actions">
            <MagneticLink className="primary" href="#projects">
              View projects <ArrowDown size={18} />
            </MagneticLink>
            <MagneticLink href="/resume.pdf" download>
              <Download size={17} />
              Resume
            </MagneticLink>
          </div>
          <div className="socials">
            {SOCIAL_LINKS.map(({ label, href }) => {
              const Icon = CONTACT_ICONS[label];
              return (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                >
                  <Icon size={20} />
                </a>
              );
            })}
            <span>
              <MapPin size={15} />
              Bhubaneswar, India
            </span>
          </div>
        </div>
        <Sculpture />
      </div>
    </section>
  );
}

function About({ live }: { live: number | null }) {
  return (
    <section id="about" className="wrap about">
      <div>
        <p className="eyebrow">About me</p>
        <h2>From model to interface</h2>
        <p>
          I'm studying Computer Science with a focus on AI and ML at KIIT
          University. I like working on both sides of an API, from training a
          model and serving its predictions to designing the screen where
          someone uses them.
        </p>
        <p>
          I lead web development at Coding Ninjas KIIT and build recruitment and
          event tools with the National Service Scheme. I'm looking for an
          internship in ML engineering, backend or full-stack development.
        </p>
      </div>
      <dl>
        <div>
          <dt>University</dt>
          <dd>KIIT</dd>
        </div>
        <div>
          <dt>Graduation</dt>
          <dd>2028</dd>
        </div>
        <div>
          <dt>CGPA</dt>
          <dd>{EDUCATION[0].cgpa}</dd>
        </div>
        <div>
          <dt>Live projects</dt>
          <dd>{live ?? "—"}</dd>
        </div>
      </dl>
    </section>
  );
}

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
    setStatus("idle");
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (status !== "success") return;
    const timer = setTimeout(() => setStatus("idle"), 3500);
    return () => clearTimeout(timer);
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      const { data } = await contactAPI.send(formData);
      if (!data?.success)
        throw new Error("Couldn’t confirm delivery. Please email me directly.");
      setStatus("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Failed to send message",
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
      <p className="eyebrow">Contact</p>
      <h2 className="mb-10">Let's talk</h2>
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
            {CONTACT_LINKS.map(({ label, value, href, external }, i) => {
              const Icon = CONTACT_ICONS[label];
              return (
                <motion.a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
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
            <fieldset className="space-y-4" disabled={loading}>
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
            </fieldset>
            {errorMessage && status === "error" && (
              <p role="alert" className="text-accent text-sm">
                {errorMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="send"
              aria-busy={loading}
            >
              <span>
                {loading ? (
                  "Sending…"
                ) : status === "success" ? (
                  <>
                    <Check size={18} />
                    Message sent
                  </>
                ) : (
                  <>
                    Send message <ArrowUpRight size={18} />
                  </>
                )}
              </span>
            </button>
            <span role="status" className="sr-only">
              {loading
                ? "Sending…"
                : status === "success"
                  ? "Message sent."
                  : ""}
            </span>
          </form>
        </motion.div>
      </div>
    </section>
  );
};

function countLive(projects: Project[]) {
  return projects.filter((project) => project.liveLink).length;
}

export default function App({
  initialProjects,
}: {
  initialProjects?: Project[];
}) {
  const [light, setLight] = useState(false);
  useEffect(
    () => setLight(document.documentElement.dataset.theme === "light"),
    [],
  );
  const toggle = () => {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setLight(!light);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      /* Use the in-memory preference. */
    }
  };
  const [live, setLive] = useState(
    initialProjects ? countLive(initialProjects) : null,
  );
  const update = React.useCallback(
    (list: Project[]) => setLive(countLive(list)),
    [],
  );
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <Navigation light={light} toggle={toggle} />
      <main>
        <Hero />
        <Projects initialProjects={initialProjects} onProjectsChange={update} />
        <About live={live} />
        <Experience items={EXPERIENCE} />
        <Skills />
        <Education items={EDUCATION} />
        <Certifications light={light} />
        <Contact />
      </main>
      <footer className="wrap">
        <span>© {new Date().getFullYear()} Soham Lodh</span>
        <a href="#home">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </MotionConfig>
  );
}
