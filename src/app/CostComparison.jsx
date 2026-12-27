
"use client";

import { useState } from "react";

const sampleTraffic = Array(24).fill(20).join(", ");

function calculateVMs(requests) {
  // Effective capacity at 70% utilization:
  // Small = 70, Medium = 140, Large = 280 requests/second.
  const slots = Math.max(1, Math.ceil(requests / 70));

  const large = Math.floor(slots / 4);
  const remaining = slots % 4;
  const medium = Math.floor(remaining / 2);
  const small = remaining % 2;

  return {
    small,
    medium,
    large,
    cost: small * 4 + medium * 8 + large * 16,
  };
}

export default function CostComparison() {
  const [users, setUsers] = useState(800);
  const [storage, setStorage] = useState(100);
  const [transfer, setTransfer] = useState(200);
  const [traffic, setTraffic] = useState(sampleTraffic);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  function calculate(e) {
    e.preventDefault();
    setError("");

    const values = traffic.split(",").map((v) => Number(v.trim()));

    if (
      values.length !== 24 ||
      values.some((v) => !Number.isFinite(v) || v < 0)
    ) {
      setError("Please enter exactly 24 valid, non-negative traffic values.");
      setResults(null);
      return;
    }

    const dailyOnDemand = values.reduce(
      (sum, requests) => sum + calculateVMs(requests).cost,
      0
    );

    const onDemandCompute = dailyOnDemand * 30;

    // Reserved IaaS provisions for the peak and is charged for all 720 hours.
    const peak = Math.max(...values);
    const peakVMs = calculateVMs(peak);
    const reservedCompute =
      peakVMs.cost * 0.6 * 720;

    // PaaS capacity is 150 req/s at 70% utilization = 105 req/s.
    const paasCompute =
      values.reduce(
        (sum, requests) =>
          sum + Math.max(1, Math.ceil(requests / 105)) * 6,
        0
      ) * 30;

    const storageCost = storage * 2;
    const transferCost = transfer * 5;

    const rows = [
      {
        name: "On-demand IaaS",
        compute: onDemandCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "Reserved IaaS",
        compute: reservedCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "PaaS",
        compute: paasCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "SaaS",
        compute: users * 150,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "On-premise",
        compute: 240000 / 36 + 3000,
        storage: storageCost,
        transfer: transferCost,
      },
    ].map((item) => ({
      ...item,
      total: item.compute + item.storage + item.transfer,
    }));

    const cheapest = rows.reduce((best, item) =>
      item.total < best.total ? item : best
    );

    setResults({ rows, cheapest, peak, peakVMs });
  }

  const money = (value) =>
    "₹" + Math.round(value).toLocaleString("en-IN");

  const maxCost = results
    ? Math.max(...results.rows.map((item) => item.total))
    : 1;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Cloud Cost Comparison
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Compare five infrastructure options using your workload.
        </p>
      </div>

      <form
        onSubmit={calculate}
        className="grid gap-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:grid-cols-2"
      >
        <div className="space-y-4">
          <h4 className="font-bold text-slate-900">Workload Details</h4>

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
            Storage (GB)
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
        </div>

        <div className="space-y-4">
          <h4 className="font-bold text-slate-900">Hourly Traffic</h4>
          <p className="text-sm text-slate-500">
            Enter 24 requests-per-second values, separated by commas.
          </p>

          <textarea
            rows={5}
            value={traffic}
            onChange={(e) => setTraffic(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          <button
            type="button"
            onClick={() => setTraffic(sampleTraffic)}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm"
          >
            Reset sample traffic
          </button>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Compare Cloud Costs →
          </button>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </form>

      {results && (
        <>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-medium text-emerald-700">
              Lowest estimated monthly cost
            </p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-900">
              {results.cheapest.name}
            </h3>
            <p className="mt-1 text-xl font-bold text-emerald-800">
              {money(results.cheapest.total)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h4 className="font-bold text-slate-900">
                Monthly Cost Breakdown
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                30 days · 720 hours · Amounts in INR
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-500">
                    <th className="p-3">Cloud Model</th>
                    <th className="p-3 text-right">Compute</th>
                    <th className="p-3 text-right">Storage</th>
                    <th className="p-3 text-right">Transfer</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {results.rows.map((item) => (
                    <tr
                      key={item.name}
                      className="border-b border-slate-100"
                    >
                      <td className="p-3 font-medium">
                        {item.name}
                        {item.name === results.cheapest.name && (
                          <span className="ml-2 text-xs text-emerald-600">
                            Cheapest
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">{money(item.compute)}</td>
                      <td className="p-3 text-right">{money(item.storage)}</td>
                      <td className="p-3 text-right">{money(item.transfer)}</td>
                      <td className="p-3 text-right font-bold">
                        {money(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h4 className="mb-5 font-bold text-slate-900">
              Visual Cost Comparison
            </h4>

            <div className="space-y-5">
              {results.rows.map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium">{item.name}</span>
                    <b>{money(item.total)}</b>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{
                        width: `${(item.total / maxCost) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h4 className="font-bold text-slate-900">Calculation Details</h4>
            <p className="mt-3 text-sm text-slate-600">
              Peak traffic: <b>{results.peak} requests/second</b>
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Reserved VM configuration:{" "}
              <b>
                {results.peakVMs.large} Large, {results.peakVMs.medium} Medium,
                {results.peakVMs.small} Small
              </b>
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              All models include the stated storage and data-transfer charges
              for comparison. On-premise compute includes server amortization
              over 36 months plus monthly power and upkeep. Traffic is assumed
              to repeat daily for 30 days. Reserved IaaS is sized for peak
              traffic and charged for all 720 hours at a 40% discount.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
