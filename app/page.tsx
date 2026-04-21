import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center">
      <div className="mb-8">
        <span className="text-6xl font-bold text-brand-500">&lt;/&gt;</span>
      </div>
      <h1 className="text-5xl font-bold text-white mb-4">DevHub</h1>
      <p className="text-xl text-gray-400 max-w-2xl mb-8">
        Developer API management platform. Generate API keys, configure rate limits,
        and monitor usage — all from one dashboard.
      </p>

      <div className="flex gap-4 mb-16">
        <Link href="/login" className="btn-primary text-lg px-8 py-3">
          Get Started
        </Link>
        <Link href="/docs" className="btn-secondary text-lg px-8 py-3">
          API Docs
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
        {[
          {
            title: "API Key Management",
            desc: "Generate, revoke, and regenerate API keys per project. Keys stored hashed with prefix visibility.",
            icon: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z",
          },
          {
            title: "Rate Limiting",
            desc: "Configurable sliding window rate limits per API key. Proper 429 responses with retry headers.",
            icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
          },
          {
            title: "Usage Analytics",
            desc: "Track every API call. View requests over time, top endpoints, error rates, and response times.",
            icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
          },
        ].map((feature) => (
          <div key={feature.title} className="card text-left">
            <svg className="w-8 h-8 text-brand-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={feature.icon} />
            </svg>
            <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
            <p className="text-sm text-gray-400">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
