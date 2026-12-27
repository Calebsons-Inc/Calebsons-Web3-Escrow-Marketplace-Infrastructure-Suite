import Link from "next/link";
import { Navbar } from "@/components/Navbar";

const FEATURES = [
  {
    title: "Smart Contract Security",
    desc: "Funds are locked in audited EVM escrow contracts until fulfillment conditions are verified.",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 4.5-3 8.4-7 9.9C8 20.4 5 16.5 5 12V7l7-4z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12.5 11.2 14.2 14.8 10.5" />
      </svg>
    ),
  },
  {
    title: "On-Chain Dispute Resolution",
    desc: "Neutral admin arbitration with transparent, verifiable payouts directly on-chain.",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m-7-4h14M6 7l-3 6h6L6 7Zm12 0-3 6h6l-3-6Z" />
      </svg>
    ),
  },
  {
    title: "Instant Settlement",
    desc: "Release escrowed ETH immediately once both parties confirm delivery — no intermediaries.",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
      </svg>
    ),
  },
];

const LIFECYCLE = [
  { step: "01", title: "Create Order", desc: "Define buyer, seller & ETH amount" },
  { step: "02", title: "Deposit Funds", desc: "Buyer locks ETH into the contract" },
  { step: "03", title: "Mark Fulfilled", desc: "Seller confirms delivery on-chain" },
  { step: "04", title: "Release Payout", desc: "Buyer releases funds to seller" },
];

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Subtle Iris ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[56rem] h-[28rem] rounded-full bg-iris-500/15 dark:bg-iris-500/20 blur-3xl"
      />

      <Navbar />

      <main className="relative">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-iris-50 dark:bg-iris-500/10 border border-iris-200 dark:border-iris-500/30 rounded-full text-iris-700 dark:text-iris-300 text-xs font-semibold tracking-wide uppercase mb-8">
            <span className="w-2 h-2 bg-iris-500 rounded-full animate-pulse" />
            Powered by Ethereum Smart Contracts
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white mb-6 leading-[1.08]">
            Trustless Escrow for{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-iris-600 via-iris-500 to-purple-500 dark:from-iris-300 dark:via-iris-400 dark:to-purple-400">
              Web3 Commerce
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Create verifiable on-chain escrow agreements in seconds. Buyers and
            sellers transact with confidence backed by smart contract security
            and dispute arbitration.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
            <Link href="/dashboard" className="btn-primary text-base px-7 py-3.5">
              Open Dashboard
            </Link>
            <Link href="/orders" className="btn-secondary text-base px-7 py-3.5">
              Browse Orders
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="card hover:border-iris-300 dark:hover:border-iris-500/40 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-iris-50 dark:bg-iris-500/15 text-iris-600 dark:text-iris-400 flex items-center justify-center mb-5">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Lifecycle */}
        <section className="max-w-7xl mx-auto px-6 py-12 pb-24">
          <div className="card">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-8">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  How Escrow Works
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Four transparent on-chain states from agreement to payout
                </p>
              </div>
              <Link
                href="/orders"
                className="text-sm font-semibold text-iris-600 dark:text-iris-400 hover:underline"
              >
                Create an order →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {LIFECYCLE.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/5"
                >
                  <span className="text-xs font-bold font-mono text-iris-600 dark:text-iris-400">
                    {item.step}
                  </span>
                  <h3 className="font-semibold text-slate-900 dark:text-white mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
