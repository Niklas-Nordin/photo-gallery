import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8 lg:py-20">
      {/* Heading */}
      <div className="mb-14 space-y-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--wine-red)]">
          A little introduction
        </p>

        <h1 className="font-serif text-4xl font-bold text-[var(--coffee-text)] md:text-5xl">
          About me
        </h1>

        <p className="mx-auto max-w-2xl text-base leading-relaxed text-[var(--coffee-text)]/80 md:text-lg">
          Behind every photograph is a moment worth remembering.
          Here is a little story about the person behind the camera.
        </p>
      </div>

      {/* Introduction */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Image placeholder */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -left-3 -top-3 h-full w-full rounded-2xl border border-[var(--wine-red)]/20" />

          <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--coffee-background)]/50">
            <div className="px-8 text-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="mx-auto mb-4 h-12 w-12 text-[var(--wine-red)]/50"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle
                  cx="8.5"
                  cy="8.5"
                  r="1.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path
                  d="m21 15-5-5L5 21"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <p className="font-serif text-xl font-semibold text-[var(--wine-red)]">
                A favourite photo
              </p>
              <p className="mt-2 text-sm text-[var(--coffee-text)]/65">
                Replace this area with a personal photograph
              </p>
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.15em] text-[var(--wine-red)]">
              Hello and welcome
            </p>

            <h2 className="font-serif text-3xl font-bold leading-tight text-[var(--coffee-text)] md:text-4xl">
              Thank you for stopping by!
            </h2>
          </div>

          <p className="leading-relaxed text-[var(--coffee-text)]/85">
            I have always enjoyed capturing moments, places and little details
            that make life special. Photography gives me a way to preserve
            those moments and look back on them whenever I want.
          </p>

          <p className="leading-relaxed text-[var(--coffee-text)]/85">
            This gallery is a collection of photographs from different
            experiences, adventures and memories. Some tell a story, some
            capture a beautiful place, and others simply remind me of a
            wonderful moment.
          </p>

          <p className="leading-relaxed text-[var(--coffee-text)]/85">
            I created this website to bring those photographs together and
            make it easy to share them with family, friends and anyone who
            enjoys looking through them.
          </p>

          <div className="border-l-2 border-[var(--wine-red)]/40 py-2 pl-5">
            <p className="font-serif text-xl italic leading-relaxed text-[var(--wine-red)]">
              "Sometimes the smallest moments become our favourite memories."
            </p>
          </div>
        </div>
      </section>

      {/* Photography section */}
      <section className="mt-20 rounded-2xl border border-[var(--border-color)] bg-[var(--coffee-background)]/40 px-6 py-12 text-center md:px-12 md:py-16">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--wine-red)]">
          Through my lens
        </p>

        <h2 className="font-serif text-3xl font-bold text-[var(--coffee-text)] md:text-4xl">
          More than just pictures
        </h2>

        <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-[var(--coffee-text)]/80">
          Every album holds its own memories. From beautiful places and
          exciting experiences to everyday moments, I hope you find something
          here that makes you smile, brings back a memory or inspires you to
          explore.
        </p>

        <Link
          href="/gallery"
          className="mt-8 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[var(--wine-red)] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-90"
        >
          Explore the gallery
          <span className="ml-2" aria-hidden="true">
            →
          </span>
        </Link>
      </section>

      {/* Closing */}
      <section className="mx-auto mt-16 max-w-2xl text-center">
        <h2 className="font-serif text-2xl font-bold text-[var(--wine-red)] md:text-3xl">
          Thanks for being here
        </h2>

        <p className="mt-4 leading-relaxed text-[var(--coffee-text)]/80">
          I hope you enjoy exploring my photographs as much as I enjoy
          capturing and sharing them. Feel free to get in touch if you have
          any questions or simply want to say hello.
        </p>

        <Link
          href="/contact"
          className="mt-6 inline-block font-medium text-[var(--wine-red)] transition-colors hover:underline"
        >
          Get in touch →
        </Link>
      </section>
    </main>
  );
}