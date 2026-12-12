import pageBackground from "../assets/images/2nd.jpg";
import panelPhoto from "../assets/images/pavel-okrema-casNrM9ub6o-unsplash.jpg";
function TicketIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 9a2 2 0 0 0 0 6v2a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-2a2 2 0 0 1 0-6V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" />
      <path d="M13 6v12" strokeDasharray="2 2.5" />
    </svg>
  );
}

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center px-4 py-8"
      style={{ backgroundImage: `url(${pageBackground})` }}
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#B47AE8]/45 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-[#F078AD]/40 blur-3xl" />

      <div className="pointer-events-none absolute right-1/3 top-1/3 h-72 w-72 rounded-full bg-[#FFAD83]/35 blur-3xl" />

      {/* Main Card */}
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/70 bg-white/20 shadow-2xl shadow-purple-900/10 backdrop-blur-none md:min-h-[600px] md:grid-cols-2">
        {/* LEFT PANEL */}
        <section className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#c9b9df] via-[#e6c6d5] to-[#f2d7c7] p-8 sm:p-12">
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: `url(${panelPhoto})` }}
          />

          {/* Soft Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#c9b9df]/25 via-[#e6c6d5]/20 to-[#f2d7c7]/30" />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/40 text-[#46335e] backdrop-blur-md">
              <TicketIcon className="h-6 w-6" />
            </div>

            <span className="text-2xl font-bold tracking-tight text-[#342542]">
              EventHub
            </span>
          </div>

          {/* Headline */}
          <div className="relative z-10 mt-12 md:mt-0">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#634d70]">
              Discover · Experience · Connect
            </p>

            <h2 className="max-w-md text-4xl font-bold leading-[1.15] tracking-tight text-[#30233b] sm:text-5xl">
              Your next great
              <br />
              night out starts here.
            </h2>

            <div className="mt-6 h-1 w-16 rounded-full bg-[#7655a4]" />
          </div>

          {/* Footer */}
          <p className="relative z-10 mt-12 text-sm text-[#594665]">
            Find experiences worth remembering.
          </p>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex items-center justify-center bg-[#fffdfb]/35 backdrop-blur-md px-7 py-12 sm:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-9">
              <h1 className="text-3xl font-bold tracking-tight text-[#30243c]">
                {title}
              </h1>

              <p className="mt-2 text-sm text-[#897e90]">{subtitle}</p>
            </div>

            {children}

            <div className="mt-8 text-center text-sm text-[#897e90]">
              {footer}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
