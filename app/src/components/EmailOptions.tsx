import { useRef, type MouseEvent } from "react";
import { ArrowUpRight, Copy, Mail, X } from "lucide-react";
import { SiGmail } from "react-icons/si";
import { ActionLabel, useAction } from "./ActionFeedback";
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
  const copy = useAction();
  const address = useRef<HTMLParagraphElement>(null);

  function copyAddress() {
    void copy.run(async signal => {
      try {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
      } catch (error) {
        if (!signal.aborted && address.current) window.getSelection()?.selectAllChildren(address.current);
        throw error;
      }
    });
  }

  return (
    <dialog
      id="email-options"
      aria-labelledby="email-options-title"
      aria-describedby="email-address"
      className="m-auto rounded-3xl border border-silver/20 bg-graphite p-5 text-pearl shadow-2xl sm:p-6"
      onClose={copy.reset}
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
          className="gleam gleam-icon"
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
          className="email-action gleam gleam-solid">
          <SiGmail size={18} aria-hidden="true" />
          Open Gmail
          <ArrowUpRight size={18} className="ml-auto" aria-hidden="true" />
        </a>
        <a href={`mailto:${EMAIL_ADDRESS}`} className="email-action gleam">
          <Mail size={18} aria-hidden="true" />
          Open default mail app
        </a>
        <button
          type="button"
          className="email-action gleam"
          disabled={copy.pending}
          aria-busy={copy.pending}
          data-state={copy.state}
          onClick={copyAddress}
        >
          <ActionLabel state={copy.state} pending="Copying…" success="Address copied" retry="Retry copy">
            <Copy size={18} aria-hidden="true" /> Copy email address
          </ActionLabel>
        </button>
      </div>
      {copy.state === "error" && (
        <p role="status" className="mt-2 text-base text-silver">
          Select the email address above and choose Copy.
        </p>
      )}
    </dialog>
  );
}
