
"use client";

import { useState } from "react";

const initialTraffic = Array(24).fill(20).join(", ");

export default function WorkloadEstimator() {
  const [users, setUsers] = useState(800);
  const [storage, setStorage] = useState(100);
  const [transfer, setTransfer] = useState(200);
  const [traffic, setTraffic] = useState(initialTraffic);
  const [osControl, setOsControl] = useState("No");
  const [campusData, setCampusData] = useState("No");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function estimateWorkload(e) {
    e.preventDefault();
    setError("");

    const values = traffic.split(",").map((v) => Number(v.trim()));

    if (
      values.length !== 24 ||
      values.some((v) => !Number.isFinite(v) || v < 0)
    ) {
      setError("Enter exactly 24 valid, non-negative traffic values.");
      setResult(null);
      return;
    }

    const capacity = [100, 200, 400];
    const rates = [4, 8, 16];

    // Smallest suitable VM for each hour, at 70% utilization.
    const hourlyIaaS = values.map((requests) => {
      const needed = Math.max(1, Math.ceil(requests / 0.7 / 100));
      const small = Math.min(needed, 1);
      const medium = Math.max(0, Math.min(needed - 1, 1));
      const large = Math.max(0, Math.ceil((requests - 140) / 280 / 0.7));
      return small * rates[0] + medium * rates[1] + large * rates[2];
    });

    const onDemandCompute = hourlyIaaS.reduce((a, b) => a + b, 0) * 30;
    const peak = Math.max(...values);
    const reservedInstances = Math.max(1, Math.ceil(peak / (400 * 0.7)));
    const reservedCompute = reservedInstances * 16 * 0.6 * 720;
    const paasCompute = values.reduce(
      (sum, r) => sum + Math.max(1, Math.ceil(r / (150 * 0.7))) * 6,
      0
    ) * 30;

    const sharedCosts = storage * 2 + transfer * 5;

    const costs = [
      { name: "On-demand IaaS", total: onDemandCompute + sharedCosts },
      { name: "Reserved IaaS", total: reservedCompute + sharedCosts },
      { name: "PaaS", total: paasCompute + sharedCosts },
      { name: "SaaS", total: users * 150 + storage * 2 + transfer * 5 },
      {
        name: "On-premise",
        total: 240000 / 36 + 3000 + sharedCosts,
      },
    ];

    let service = "PaaS";
    if (osControl === "Yes") service = "IaaS";
    else if (campusData === "Yes") service = "IaaS";
    else if (costs[3].total < costs[2].total) service = "SaaS";

    const deployment =
      campusData === "Yes" ? "Private Cloud" : "Public Cloud";

    setResult({
      costs,
      service,
      deployment,
      peak,
      average: values.reduce((a, b) => a + b, 0) / 24,
    });
  }

  const money = (value) =>
    "₹" + Math.round(value).toLocaleString("en-IN");

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Workload Configuration
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Enter your startup's workload details to estimate cloud costs.
        </p>
      </div>

      <form onSubmit={estimateWorkload} className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h4 className="font-bold text-slate-900">Business Requirements</h4>

          <label className="block text-sm font-medium">
            Number of users
            <input
              type="number"
              min="1"
              value={users}
              onChange={(e) => setUsers(Math.max(1, Number(e.target.value)))}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Storage required (GB)
            <input
              type="number"
              min="0"
              value={storage}
              onChange={(e) => setStorage(Math.max(0, Number(e.target.value)))}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Monthly data transfer out (GB)
            <input
              type="number"
              min="0"
              value={transfer}
              onChange={(e) => setTransfer(Math.max(0, Number(e.target.value)))}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Do you need OS-level control?
            <select
              value={osControl}
              onChange={(e) => setOsControl(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            >
              <option>No</option>
              <option>Yes</option>
            </select>
          </label>

          <label className="block text-sm font-medium">
            Must data stay on campus?
            <select
              value={campusData}
              onChange={(e) => setCampusData(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            >
              <option>No</option>
              <option>Yes</option>
            </select>
          </label>
        </div>

        <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h4 className="font-bold text-slate-900">
            24-Hour Traffic Pattern
          </h4>
          <p className="text-sm leading-6 text-slate-500">
            Enter 24 comma-separated requests-per-second values, one for each
            hour from 00:00 to 23:00.
          </p>

          <textarea
            value={traffic}
            onChange={(e) => setTraffic(e.target.value)}
            rows={6}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          <p className="text-xs text-slate-400">
            Example: 20, 20, 30, 40 ... (24 values total)
          </p>

          <button
            type="button"
            onClick={() => setTraffic(initialTraffic)}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600"
          >
            Reset sample traffic
          </button>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Calculate Cloud Estimate →
          </button>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </form>

      {result && (
        <div className="space-y-5 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900">
            Estimation Results
          </h3>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-sm text-slate-500">Recommended Service</p>
              <h4 className="mt-2 text-xl font-bold text-blue-700">
                {result.service}
              </h4>
            </div>
            <div className="rounded-xl bg-indigo-50 p-4">
              <p className="text-sm text-slate-500">Deployment Model</p>
              <h4 className="mt-2 text-xl font-bold text-indigo-700">
                {result.deployment}
              </h4>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-slate-500">Peak Traffic</p>
              <h4 className="mt-2 text-xl font-bold text-emerald-700">
                {result.peak} req/sec
              </h4>
            </div>
          </div>

          <h4 className="font-bold text-slate-900">
            Monthly Cost Breakdown
          </h4>

          {result.costs.map((item) => (
            <div
              key={item.name}
              className="flex justify-between border-b border-slate-100 py-3 text-sm"
            >
              <span className="text-slate-600">{item.name}</span>
              <b>{money(item.total)}</b>
            </div>
          ))}

          <p className="text-xs leading-5 text-slate-400">
            Estimates use the hackathon rate card. The traffic curve is assumed
            to repeat daily for 30 days. These are preliminary calculations;
            the reserved and VM allocation logic will be refined in the next
            implementation step.
          </p>
        </div>
      )}
    </div>
  );
}
