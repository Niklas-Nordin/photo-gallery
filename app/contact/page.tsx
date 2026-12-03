
"use client";

import { useState } from "react";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Replace with your mother's email address
  const emailAddress = "niklas@nordindev.se";

  // Replace with the Web3Forms access key connected to her email
  const accessKey = "b1d63df7-25c6-4af3-a3db-e35714a6c9c4";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Could not copy the email address.");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    formData.append("access_key", accessKey);
    formData.append("subject", "New message from the photo gallery");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setIsSuccess(true);
        form.reset();
      } else {
        alert("Something went wrong. Please try again or email me directly.");
      }
    } catch {
      alert("Network error. Please try again or email me directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8 lg:py-20">
      {/* Heading */}
      <div className="mb-12 space-y-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--wine-red)]">
          Get in touch
        </p>

        <h1 className="font-serif text-4xl font-bold text-[var(--coffee-text)] md:text-5xl">
          Contact me
        </h1>

        <p className="mx-auto max-w-2xl text-base leading-relaxed text-[var(--coffee-text)]/80 md:text-lg">
          Have a question about my photos, want to share a memory, or just
          want to say hello? I would love to hear from you!
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-5 lg:gap-12">
        {/* Contact information */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--coffee-background)]/40 p-7">
            <h2 className="mb-3 font-serif text-2xl font-bold text-[var(--wine-red)]">
              Let's talk!
            </h2>

            <p className="leading-relaxed text-[var(--coffee-text)]">
              Whether you have a question, a suggestion, or simply want to
              get in touch, feel free to send me a message.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--wine-red)]/10 text-[var(--wine-red)]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="m4 7 8 6 8-6"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="mb-1 text-sm font-medium text-[var(--coffee-text)]/60">
                    Email
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${emailAddress}`}
                      className="break-all font-medium text-[var(--wine-red)] transition-colors hover:underline"
                    >
                      {emailAddress}
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--wine-red)] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:opacity-90 cursor-pointer"
                    >
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--wine-red)]/10 text-[var(--wine-red)]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="12"
                      cy="10"
                      r="2.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                  </svg>
                </div>

                <div>
                  <p className="mb-1 text-sm font-medium text-[var(--coffee-text)]/60">
                    Location
                  </p>
                  <p className="font-medium text-[var(--coffee-text)]">
                    Sweden
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="px-2 text-sm italic leading-relaxed text-[var(--coffee-text)]/65">
            Thank you for visiting my photo gallery. I hope you have enjoyed
            looking through my pictures!
          </p>
        </div>

        {/* Contact form */}
        <div className="lg:col-span-3">
          {isSuccess ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[var(--border-color)] bg-white p-8 text-center shadow-sm">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--wine-red)]/10 text-[var(--wine-red)]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-8 w-8"
                  aria-hidden="true"
                >
                  <path
                    d="m5 12 4.5 4.5L19 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h2 className="font-serif text-2xl font-bold text-[var(--wine-red)]">
                Message sent!
              </h2>

              <p className="mt-3 max-w-sm leading-relaxed text-[var(--coffee-text)]/80">
                Thank you for getting in touch. Your message has been sent
                successfully. I will get back to you as soon as possible.
              </p>

              <button
                type="button"
                onClick={() => setIsSuccess(false)}
                className="mt-7 rounded-xl bg-[var(--wine-red)] px-6 py-3 text-sm font-medium text-white transition-colors hover:opacity-90 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-2xl border border-[var(--border-color)] bg-white p-6 shadow-sm md:p-8"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-[var(--wine-red)]">
                  Send me a message
                </h2>
                <p className="mt-2 text-sm text-[var(--coffee-text)]/65">
                  Fill in the form below and I will get back to you.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-[var(--coffee-text)]"
                >
                  Name
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--background-color)] px-4 py-3 text-sm text-[var(--coffee-text)] outline-none transition-colors placeholder:text-[var(--coffee-text)]/40 focus:border-[var(--wine-red)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-[var(--coffee-text)]"
                >
                  Email
                </label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  placeholder="your@email.com"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--background-color)] px-4 py-3 text-sm text-[var(--coffee-text)] outline-none transition-colors placeholder:text-[var(--coffee-text)]/40 focus:border-[var(--wine-red)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="message"
                  className="text-sm font-medium text-[var(--coffee-text)]"
                >
                  Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  placeholder="Write your message here..."
                  className="w-full resize-none rounded-xl border border-[var(--border-color)] bg-[var(--background-color)] px-4 py-3 text-sm text-[var(--coffee-text)] outline-none transition-colors placeholder:text-[var(--coffee-text)]/40 focus:border-[var(--wine-red)]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer rounded-xl bg-[var(--wine-red)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? "Sending..." : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
