
"use client";

import { useEffect, useState } from "react";
import WorkloadEstimator from "./WorkloadEstimator";
import CostComparison from "./CostComparison";
import ElasticitySimulator from "./ElasticitySimulator";
import SavedScenarios from "./SavedScenarios";
import HowWeDecide from "./HowWeDecide";
import CloudProviderComparison from "./CloudProviderComparison";

const menuItems = [
  { name: "Dashboard", icon: "▦" },
  { name: "Workload Estimator", icon: "⌘" },
  { name: "Cost Comparison", icon: "₹" },
  { name: "Elasticity Simulator", icon: "↗" },
  { name: "Cloud Provider Comparison", icon: "☁" },
  { name: "Saved Scenarios", icon: "▤" },
  { name: "How We Decide", icon: "ⓘ" },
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

  // Analytics states
  const [scenarios, setScenarios] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState("");

  // Fetch live data from MongoDB
  useEffect(() => {
    async function loadAnalytics() {
      try {
        setAnalyticsLoading(true);
        setAnalyticsError("");

        const response = await fetch("/api/scenarios", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.message || "Unable to load analytics."
          );
        }

        setScenarios(data.scenarios || []);
      } catch (error) {
        setAnalyticsError(error.message || "Unable to load analytics.");
      } finally {
        setAnalyticsLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  // Calculate analytics from saved scenarios
  const totalScenarios = scenarios.length;

  const totalUsers = scenarios.reduce(
    (total, item) => total + Number(item.users || 0),
    0
  );

  const totalStorage = scenarios.reduce(
    (total, item) => total + Number(item.storage || 0),
    0
  );

  const peakTraffic = scenarios.reduce((highest, item) => {
    const traffic = Array.isArray(item.traffic) ? item.traffic : [];
    const scenarioPeak = traffic.reduce(
      (max, value) => Math.max(max, Number(value) || 0),
      0
    );

    return Math.max(highest, scenarioPeak);
  }, 0);

  const stats = [
    {
      title: "Total Scenarios",
      value: totalScenarios.toLocaleString("en-IN"),
      note: "Saved in MongoDB Atlas",
      icon: "▤",
    },
    {
      title: "Total Users",
      value: totalUsers.toLocaleString("en-IN"),
      note: "Across all saved scenarios",
      icon: "♙",
    },
    {
      title: "Total Storage",
      value: `${totalStorage.toLocaleString("en-IN")} GB`,
      note: "Combined storage requirement",
      icon: "▣",
    },
    {
      title: "Peak Traffic",
      value: `${peakTraffic.toLocaleString("en-IN")} req/s`,
      note: "Highest recorded scenario traffic",
      icon: "↗",
    },
  ];

  const maxUsers = Math.max(
    1,
    ...scenarios.map((item) => Number(item.users) || 0)
  );

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800 md:flex">
      <aside className="w-full border-r border-slate-200 bg-white p-5 md:fixed md:inset-y-0 md:w-64">
        <div className="mb-9 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl text-white">
            ☁
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">CloudWise</h1>
            <p className="text-xs text-slate-500">
              Cloud Cost Intelligence
            </p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="grid grid-cols-2 gap-2 md:block md:space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                active === item.name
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
          <p className="text-sm font-semibold text-blue-900">
            CloudWise Tip
          </p>
          <p className="mt-2 text-xs leading-5 text-blue-700">
            Right-sizing resources and scaling with demand can reduce
            unnecessary cloud spending.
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
            <p className="text-sm text-slate-500">
              Cloud workspace / {active}
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {active}
            </h2>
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
        ) : active === "How We Decide" ? (
          <HowWeDecide />
        ) : active === "Cloud Provider Comparison" ? (
          <CloudProviderComparison />
        ) : active === "Dashboard" ? (
          <>
            {/* LIVE ANALYTICS CARDS */}
            <div className="mb-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Analytics Overview
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Live statistics from your saved MongoDB scenarios
                  </p>
                </div>

                <button
                  onClick={async () => {
                    try {
                      setAnalyticsLoading(true);
                      setAnalyticsError("");

                      const response = await fetch("/api/scenarios", {
                        cache: "no-store",
                      });

                      const data = await response.json();

                      if (!response.ok) {
                        throw new Error(
                          data.error || data.message || "Refresh failed."
                        );
                      }

                      setScenarios(data.scenarios || []);
                    } catch (error) {
                      setAnalyticsError(error.message);
                    } finally {
                      setAnalyticsLoading(false);
                    }
                  }}
                  disabled={analyticsLoading}
                  className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-600 shadow-sm hover:bg-blue-50 disabled:opacity-50"
                >
                  {analyticsLoading ? "Loading..." : "↻ Refresh Analytics"}
                </button>
              </div>

              {analyticsError && (
                <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {analyticsError}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        {stat.title}
                      </p>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                        {stat.icon}
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-bold text-slate-900">
                      {analyticsLoading ? "..." : stat.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* COST COMPARISON */}
            <div className="mb-6 grid gap-6 xl:grid-cols-3">
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Monthly Cost Comparison
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Illustrative sample costs in INR
                    </p>
                  </div>

                  <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                    30 days · 720 hours
                  </span>
                </div>

                <div className="space-y-5">
                  {costs.map((item) => (
                    <div key={item.name}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="font-medium text-slate-600">
                          {item.name}
                        </span>
                        <span className="font-semibold text-slate-800">
                          ₹{item.cost.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(item.cost / 31000) * 100}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RECOMMENDATION */}
              <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
                <p className="text-sm text-slate-400">
                  Cloud recommendation
                </p>

                <div className="mt-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500 text-3xl">
                  ☁
                </div>

                <h3 className="mt-5 text-2xl font-bold">PaaS</h3>

                <p className="mt-3 text-sm leading-6 text-slate-300">
                  A managed platform can simplify deployment and reduce
                  infrastructure management for suitable workloads.
                </p>

                <div className="mt-6 border-t border-slate-700 pt-5">
                  <p className="text-xs text-slate-400">
                    Deployment recommendation
                  </p>
                  <p className="mt-2 font-semibold">Public Cloud</p>
                </div>

                <button
                  onClick={() => setActive("Workload Estimator")}
                  className="mt-6 w-full rounded-xl bg-blue-500 px-4 py-3 text-sm font-semibold hover:bg-blue-400"
                >
                  Estimate my workload →
                </button>
              </div>
            </div>

            {/* WORKLOAD ANALYTICS */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-slate-900">
                  Users Across Scenarios
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Comparison of saved workload sizes
                </p>

                {analyticsLoading ? (
                  <p className="mt-6 text-sm text-slate-500">
                    Loading analytics...
                  </p>
                ) : scenarios.length === 0 ? (
                  <p className="mt-6 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                    No saved scenarios available. Save a scenario to see
                    analytics here.
                  </p>
                ) : (
                  <div className="mt-6 space-y-5">
                    {scenarios.map((item) => (
                      <div key={item._id || item.id}>
                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-600">
                            {item.name}
                          </span>
                          <span className="font-semibold text-slate-800">
                            {Number(item.users || 0).toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{
                              width: `${
                                ((Number(item.users) || 0) / maxUsers) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DATABASE SUMMARY */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-slate-900">
                  Workload Analytics
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Combined database workload information
                </p>

                <div className="mt-5 space-y-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Saved scenarios
                    </span>
                    <b>{analyticsLoading ? "..." : totalScenarios}</b>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Combined users
                    </span>
                    <b>
                      {analyticsLoading
                        ? "..."
                        : totalUsers.toLocaleString("en-IN")}
                    </b>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Combined storage
                    </span>
                    <b>
                      {analyticsLoading
                        ? "..."
                        : `${totalStorage.toLocaleString("en-IN")} GB`}
                    </b>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Peak traffic
                    </span>
                    <b>
                      {analyticsLoading
                        ? "..."
                        : `${peakTraffic.toLocaleString("en-IN")} req/s`}
                    </b>
                  </div>

                  <button
                    onClick={() => setActive("Saved Scenarios")}
                    className="w-full rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    Manage Saved Scenarios →
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
              ☁
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              {active}
            </h3>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              This section is ready for the next development step. We will
              connect it to the CloudWise estimation engine and database.
            </p>

            <button
              onClick={() => setActive("Dashboard")}
              className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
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
