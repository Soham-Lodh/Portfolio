import { useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail, X } from "lucide-react";
import { SiGmail } from "react-icons/si";
import { EMAIL_ADDRESS } from "../data/portfolio";

const gmail = "https://mail.google.com/mail/?" + new URLSearchParams({
  view: "cm",
  fs: "1",
  to: EMAIL_ADDRESS,
});

// Preserve the native mailto link for modified clicks and older browsers.
export function openEmailOptions(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const dialog = document.getElementById("email-options") as HTMLDialogElement | null;
  if (!dialog?.showModal) return;
  dialog.showModal();
  event.preventDefault();
}

export default function EmailOptions() {
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const address = useRef<HTMLParagraphElement>(null);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopy("copied");
    } catch {
      // Clipboard permission can be denied in embedded browsers.
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      setCopy("manual");
    }
  }

  return (
    <dialog
      id="email-options"
      aria-labelledby="email-options-title"
      aria-describedby="email-address"
      className="m-auto rounded-3xl border border-silver/20 bg-graphite p-5 text-pearl shadow-2xl sm:p-6"
      onClose={() => setCopy("idle")}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        const { clientX: x, clientY: y } = event;
        if (x < box.left || x > box.right || y < box.top || y > box.bottom) {
          event.currentTarget.close();
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="email-options-title" className="text-3xl">Email Soham</h2>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full text-silver hover:bg-elevated hover:text-pearl"
          aria-label="Close email options"
          onClick={event => event.currentTarget.closest("dialog")?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <p id="email-address" className="mb-5 select-all break-all text-silver" ref={address}>
        {EMAIL_ADDRESS}
      </p>
      <div className="grid gap-2">
        <a href={gmail} target="_blank" rel="noopener noreferrer"
          className="email-action bg-accent text-obsidian hover:bg-lavender">
          <SiGmail size={18} aria-hidden="true" />
          Open Gmail
          <ArrowUpRight size={18} className="ml-auto" aria-hidden="true" />
        </a>
        <a href={`mailto:${EMAIL_ADDRESS}`} className="email-action bg-elevated hover:text-accent">
          <Mail size={18} aria-hidden="true" />
          Open default mail app
        </a>
        <button type="button" className="email-action text-accent hover:bg-elevated" onClick={copyAddress}>
          {copy === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          <span role="status">{copy === "copied" ? "Address copied" : "Copy email address"}</span>
        </button>
      </div>
      {copy === "manual" && (
        <p role="status" className="mt-2 text-base text-silver">
          Select the email address above and choose Copy.
        </p>
      )}
    </dialog>
  );
}
