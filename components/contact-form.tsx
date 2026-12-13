"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "fallback" | "error">("idle");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState("sending"); setNotice("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json() as { success?: boolean; configured?: boolean; error?: string };
      if (result.success) { setState("sent"); setNotice("Thanks for reaching out. Your message has been sent."); form.reset(); }
      else if (result.configured === false) { setState("fallback"); setNotice(result.error ?? "Email delivery is not configured."); }
      else { setState("error"); setNotice(result.error ?? "Could not send your message. Please email me directly."); }
    } catch {
      setState("error"); setNotice("Could not reach the contact service. Please email me directly.");
    }
  }

  return <form className="contact-form" onSubmit={submit}>
    <div className="form-row"><label>Name<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Your name" /></label><label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label></div>
    <label>Subject<input name="subject" required minLength={3} maxLength={160} placeholder="What would you like to discuss?" /></label>
    <label>Message<textarea name="message" required minLength={10} maxLength={5000} rows={5} placeholder="A little context goes a long way…" /></label>
    <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <div className="form-footer"><button className="button button-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}<span>↗</span></button>{notice && <p className={`form-notice ${state}`} role="status">{notice}</p>}</div>
  </form>;
}
