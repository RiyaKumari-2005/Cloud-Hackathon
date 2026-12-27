
"use client";

import { useState } from "react";
import WorkloadEstimator from "./WorkloadEstimator";
import CostComparison from "./CostComparison";
import ElasticitySimulator from "./ElasticitySimulator";
import SavedScenarios from "./SavedScenarios";

const menuItems = [
  { name: "Dashboard", icon: "▦" },
  { name: "Workload Estimator", icon: "⌘" },
  { name: "Cost Comparison", icon: "₹" },
  { name: "Elasticity Simulator", icon: "↗" },
  { name: "Saved Scenarios", icon: "▤" },
  { name: "How We Decide", icon: "ⓘ" },
];

const stats = [
  { title: "Estimated Monthly Cost", value: "₹18,450", note: "Example estimate", icon: "₹" },
  { title: "Potential Savings", value: "32%", note: "With optimized scaling", icon: "↘" },
  { title: "Recommended Model", value: "PaaS", note: "Based on sample workload", icon: "☁" },
  { title: "Deployment Model", value: "Public Cloud", note: "Scalable infrastructure", icon: "◉" },
];

const costs = [
  { name: "On-demand IaaS", cost: 22400, color: "#64748b" },
  { name: "Reserved IaaS", cost: 15600, color: "#8b5cf6" },
  { name: "PaaS", cost: 18450, color: "#2563eb" },
  { name: "SaaS", cost: 25000, color: "#0d9488" },
  { name: "On-premise", cost: 31000, color: "#f59e0b" },
];

export default function Home() {
  const [active, setActive] = useState("Dashboard");

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800 md:flex">
      <aside className="w-full border-r border-slate-200 bg-white p-5 md:fixed md:inset-y-0 md:w-64">
        <div className="mb-9 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl text-white">☁</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">CloudWise</h1>
            <p className="text-xs text-slate-500">Cloud Cost Intelligence</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
        <nav className="grid grid-cols-2 gap-2 md:block md:space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${active === item.name
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                  : "text-slate-600 hover:bg-slate-100"
                }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-8 rounded-2xl bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-900">CloudWise Tip</p>
          <p className="mt-2 text-xs leading-5 text-blue-700">
            Right-sizing resources and scaling with demand can reduce unnecessary cloud spending.
          </p>
        </div>

        <div className="mt-8 hidden border-t border-slate-100 pt-5 md:block">
          <p className="text-xs text-slate-400">CLOUDWISE PROJECT</p>
          <p className="mt-1 text-sm font-medium">Cloud Hackathon 2026</p>
        </div>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:ml-64 md:p-9">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Cloud workspace / {active}</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{active}</h2>
            <p className="mt-2 text-sm text-slate-500">
              Understand your workload. Optimize your cloud costs.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              ● System ready
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              CW
            </div>
          </div>
        </header>

        {active === "Saved Scenarios" ? (
          <SavedScenarios />
        ) : active === "Elasticity Simulator" ? (
          <ElasticitySimulator />
          ) : active === "Workload Estimator" ? (
            <WorkloadEstimator />
          ) : active === "Cost Comparison" ? (
            <CostComparison />
          ) : active === "Dashboard" ? (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">{stat.title}</p>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">{stat.icon}</span>
                    </div>
                    <h3 className="mt-4 text-2xl font-bold text-slate-900">{stat.value}</h3>
                    <p className="mt-2 text-xs text-slate-400">{stat.note}</p>
                  </div>
                ))}
              </div>

              <div className="mb-6 grid gap-6 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900">Monthly Cost Comparison</h3>
                      <p className="mt-1 text-xs text-slate-500">Illustrative sample costs in INR</p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">30 days · 720 hours</span>
                  </div>
                  <div className="space-y-5">
                    {costs.map((item) => (
                      <div key={item.name}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="font-medium text-slate-600">{item.name}</span>
                          <span className="font-semibold text-slate-800">₹{item.cost.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${(item.cost / 31000) * 100}%`, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
                  <p className="text-sm text-slate-400">Cloud recommendation</p>
                  <div className="mt-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500 text-3xl">☁</div>
                  <h3 className="mt-5 text-2xl font-bold">PaaS</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    A managed platform can simplify deployment and reduce infrastructure management for suitable workloads.
                  </p>
                  <div className="mt-6 border-t border-slate-700 pt-5">
                    <p className="text-xs text-slate-400">Deployment recommendation</p>
                    <p className="mt-2 font-semibold">Public Cloud</p>
                  </div>
                  <button onClick={() => setActive("Workload Estimator")} className="mt-6 w-full rounded-xl bg-blue-500 px-4 py-3 text-sm font-semibold hover:bg-blue-400">
                    Estimate my workload →
                  </button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900">Workload Overview</h3>
                  <p className="mt-1 text-xs text-slate-500">Sample workload configuration</p>
                  <div className="mt-5 space-y-4">
                    <div className="flex justify-between text-sm"><span className="text-slate-500">Monthly users</span><b>800</b></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-500">Storage required</span><b>100 GB</b></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-500">Data transfer out</span><b>200 GB</b></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-500">OS-level control</span><b>No</b></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-500">Campus data restriction</span><b>No</b></div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900">Optimization checklist</h3>
                  <p className="mt-1 text-xs text-slate-500">Important cloud planning factors</p>
                  <div className="mt-5 space-y-4 text-sm">
                    {["Analyze hourly traffic patterns", "Compare all five pricing models", "Plan for automatic scaling", "Check data residency requirements"].map((item) => (
                      <div key={item} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">✓</span>
                        <span className="text-slate-600">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">☁</div>
              <h3 className="mt-5 text-xl font-bold text-slate-900">{active}</h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                This section is ready for the next development step. We will connect it to the CloudWise estimation engine and database.
              </p>
              <button onClick={() => setActive("Dashboard")} className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                ← Back to Dashboard
              </button>
            </div>
          )}

        <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
          CloudWise · Cloud Cost Intelligence · Hackathon 2026
        </footer>
      </section>
    </main>
  );
}
