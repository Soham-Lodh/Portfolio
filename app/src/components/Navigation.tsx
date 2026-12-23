import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { NAV_LINKS } from "../data/portfolio";
import { signaturePath } from "../signature";

export function MagneticLink({
  href,
  children,
  className = "",
  download,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  download?: boolean;
}) {
  return (
    <a
      className={"magnet " + className}
      href={href}
      download={download}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--mx",
          (e.clientX - rect.x - rect.width / 2) * 0.1 + "px",
        );
        el.style.setProperty(
          "--my",
          (e.clientY - rect.y - rect.height / 2) * 0.2 + "px",
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--mx");
        e.currentTarget.style.removeProperty("--my");
      }}
    >
      <span>
        <span>{children}</span>
      </span>
    </a>
  );
}

// Measure both edges, including when the font finishes loading or the row resizes.
export function Glide({
  active,
  label,
  children,
  className,
}: {
  active: string;
  label: string;
  children: ReactNode;
  className: string;
}) {
  const group = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = group.current!;
    const target = el.querySelector<HTMLElement>(
      '[aria-current], [aria-pressed="true"], [data-current="true"]',
    );
    if (!target) {
      el.style.removeProperty("--pill-opacity");
      return;
    }
    const update = () => {
      const left = target.offsetLeft;
      el.dataset.direction =
        left < parseFloat(el.style.getPropertyValue("--left"))
          ? "left"
          : "right";
      el.style.setProperty("--left", left + "px");
      el.style.setProperty(
        "--right",
        el.clientWidth - left - target.offsetWidth + "px",
      );
      el.style.setProperty("--pill-opacity", "1");
    };
    update();
    const ro = new ResizeObserver(update);
    for (const child of el.children) ro.observe(child);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);
  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      className={"glide " + className}
    >
      {children}
    </div>
  );
}

function ThemeSwitch({
  light,
  toggle,
}: {
  light: boolean;
  toggle: () => void;
}) {
  return (
    <button
      className="theme"
      type="button"
      role="switch"
      aria-checked={light}
      aria-label="Light theme"
      title={light ? "Use dark theme" : "Use light theme"}
      onClick={toggle}
    >
      <span>
        <Moon size={14} />
        <Sun size={15} />
      </span>
    </button>
  );
}

export default function Navigation({
  light,
  toggle,
}: {
  light: boolean;
  toggle: () => void;
}) {
  const [menuType, setMenuType] = useState<"desktop" | "mobile" | null>(null);
  const open = menuType !== null;
  const [active, setActive] = useState("#home");
  const bar = useRef<HTMLElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const primary = NAV_LINKS.slice(0, 4);
  const secondary = NAV_LINKS.slice(4, -1);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) =>
      document.querySelector(link.href)!,
    );
    let frame = 0;
    const measure = () => {
      frame = 0;
      const current = sections
        .filter((el) => el.getBoundingClientRect().top <= 130)
        .pop();
      setActive(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2
          ? "#contact"
          : "#" + (current?.id || "home"),
      );
      bar.current!.classList.toggle("raised", scrollY > 12);
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: Event) => {
      const target = e.target as Node;
      if (
        !origin.current?.contains(target) &&
        !bar.current?.querySelector(".dropdown")?.contains(target)
      )
        setMenuType(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuType(null);
        origin.current?.focus();
      }
    };
    const resize = () => setMenuType(null);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", resize);
    };
  }, [open]);

  const link = ({ href, label }: (typeof NAV_LINKS)[number]) => (
    <a
      key={href}
      href={href}
      onClick={() => setMenuType(null)}
      aria-current={active === href ? "location" : undefined}
    >
      {label}
    </a>
  );
  const menu = (mobile: boolean) => (
    <div
      className={mobile ? "mobile-nav" : "more"}
      data-current={!mobile && secondary.some((l) => l.href === active)}
    >
      <button
        aria-expanded={menuType === (mobile ? "mobile" : "desktop")}
        aria-label={mobile ? "Navigation" : "More sections"}
        onClick={(e) => {
          origin.current = e.currentTarget;
          setMenuType(open ? null : mobile ? "mobile" : "desktop");
        }}
      >
        {mobile ? (
          open ? (
            <X />
          ) : (
            <Menu />
          )
        ) : (
          <>
            More <ChevronDown size={14} />
          </>
        )}
      </button>
      {menuType === (mobile ? "mobile" : "desktop") && (
        <div className="dropdown">
          {(mobile ? NAV_LINKS : secondary).map(link)}
        </div>
      )}
    </div>
  );
  return (
    <nav ref={bar} aria-label="Primary" className="topbar">
      <div className="wrap">
        <a href="#home" aria-label="Soham Lodh home">
          <svg
            className="brand-mark"
            viewBox="-60 -4 306 114"
            aria-hidden="true"
          >
            <path
              d={signaturePath}
              fill="currentColor"
              fillRule="evenodd"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </a>
        <Glide active={active} label="Sections" className="desktop-nav">
          {primary.map(link)}
          {menu(false)}
        </Glide>
        <div className="nav-actions">
          <ThemeSwitch light={light} toggle={toggle} />
          <MagneticLink href="#contact" className="talk">
            Let's talk <ArrowUpRight size={16} />
          </MagneticLink>
          {menu(true)}
        </div>
      </div>
    </nav>
  );
}
