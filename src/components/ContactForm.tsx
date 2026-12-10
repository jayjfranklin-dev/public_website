"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      e.currentTarget?.reset();
    } catch {
      setStatus("error");
    }
  }

  const input =
    "w-full rounded-xl border border-line bg-white/[0.03] px-4 py-3 text-white placeholder:text-zinc-600 outline-none transition focus:border-violet/70 focus:bg-white/[0.05]";

  if (status === "sent") {
    return (
      <div className="card p-8 text-center">
        <p className="text-lg font-semibold text-white">Thanks, your message is on its way.</p>
        <p className="mt-2 text-zinc-400">I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-zinc-400">Name</span>
          <input name="name" required maxLength={120} className={input} placeholder="Ada Lovelace" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-zinc-400">Email</span>
          <input name="email" type="email" required maxLength={200} className={input} placeholder="ada@example.com" />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm text-zinc-400">Message</span>
        <textarea name="message" required rows={5} maxLength={5000} className={input} placeholder="What would you like to talk about?" />
      </label>
      {/* Honeypot: real people never see or fill this. */}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-red-400" role="status">
          {status === "error" && "Something went wrong. Please try again."}
        </p>
        <button
          disabled={status === "sending"}
          className="rounded-full bg-gradient-to-r from-violet to-cyan px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
