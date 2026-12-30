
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
  const [loading, setLoading] = useState(false);

  const money = (value) =>
    "₹" + Math.round(Number(value) || 0).toLocaleString("en-IN");

  async function estimateWorkload(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    const values = traffic.split(",").map((v) => Number(v.trim()));

    if (
      values.length !== 24 ||
      values.some((v) => !Number.isFinite(v) || v < 0)
    ) {
      setError("Enter exactly 24 valid, non-negative traffic values.");
      return;
    }

    if (
      !Number.isFinite(users) || users < 1 ||
      !Number.isFinite(storage) || storage < 0 ||
      !Number.isFinite(transfer) || transfer < 0
    ) {
      setError("Please enter valid workload details.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          users: Number(users),
          storage: Number(storage),
          transfer: Number(transfer),
          traffic: values,
          osControl,
          campusData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Estimation failed.");
      }

      const cheapestCost = data.costs.reduce((lowest, item) =>
        item.total < lowest.total ? item : lowest
      );

      setResult({
        costs: data.costs,
        service: data.recommendation.service,
        serviceReason: data.recommendation.serviceReason,
        deployment: data.recommendation.deployment,
        deploymentReason: data.recommendation.deploymentReason,
        peak: data.traffic.peak,
        average: data.traffic.average,
        reservedVM: data.reservedConfiguration.vm,
        reservedInstances: data.reservedConfiguration.instances,
        cheapestCost,
      });
    } catch (error) {
      setError(error.message || "Unable to connect to the API.");
    } finally {
      setLoading(false);
    }
  }

  const highestCost = result
    ? Math.max(...result.costs.map((item) => Number(item.total) || 0))
    : 0;

  const estimatedSavings = result
    ? Math.max(0, highestCost - Number(result.cheapestCost.total))
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Workload Configuration
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Enter your workload details to calculate cloud costs
          and receive recommendations.
        </p>
      </div>

      <form onSubmit={estimateWorkload} className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h4 className="font-bold text-slate-900">
            Business Requirements
          </h4>

          <label className="block text-sm font-medium">
            Number of users
            <input
              type="number"
              min="1"
              value={users}
              onChange={(e) => setUsers(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Storage required (GB)
            <input
              type="number"
              min="0"
              value={storage}
              onChange={(e) => setStorage(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Monthly data transfer out (GB)
            <input
              type="number"
              min="0"
              value={transfer}
              onChange={(e) => setTransfer(Number(e.target.value))}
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
            Enter 24 comma-separated requests-per-second values,
            one for each hour from 00:00 to 23:00.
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
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Calculating..." : "Calculate Cloud Estimate →"}
          </button>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </div>
      </form>

      {result && (
        <div className="space-y-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900">
            CloudWise Recommendation
          </h3>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-sm text-slate-500">
                Recommended Service
              </p>
              <h4 className="mt-2 text-xl font-bold text-blue-700">
                {result.service}
              </h4>
            </div>

            <div className="rounded-xl bg-indigo-50 p-4">
              <p className="text-sm text-slate-500">
                Deployment Model
              </p>
              <h4 className="mt-2 text-xl font-bold text-indigo-700">
                {result.deployment}
              </h4>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-slate-500">
                Peak Traffic
              </p>
              <h4 className="mt-2 text-xl font-bold text-emerald-700">
                {result.peak} req/sec
              </h4>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-blue-100 p-4">
              <h4 className="font-bold text-slate-900">
                Why this service model?
              </h4>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {result.serviceReason}
              </p>
            </div>

            <div className="rounded-xl border border-indigo-100 p-4">
              <h4 className="font-bold text-slate-900">
                Why this deployment model?
              </h4>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {result.deploymentReason}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Average Traffic
              </p>
              <h4 className="mt-2 text-lg font-bold">
                {Number(result.average).toFixed(2)} req/sec
              </h4>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Reserved Configuration
              </p>
              <h4 className="mt-2 text-lg font-bold">
                {result.reservedInstances} × {result.reservedVM}
              </h4>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-bold text-slate-900">
              Monthly Cost Breakdown
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-slate-600">
                    <th className="p-3">Model</th>
                    <th className="p-3">Compute</th>
                    <th className="p-3">Storage</th>
                    <th className="p-3">Transfer</th>
                    <th className="p-3">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {result.costs.map((item) => (
                    <tr key={item.name} className="border-b">
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">{money(item.compute)}</td>
                      <td className="p-3">{money(item.storage)}</td>
                      <td className="p-3">{money(item.transfer)}</td>
                      <td className="p-3 font-bold">{money(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-sm font-semibold text-emerald-800">
                Lowest Monthly Cost
              </p>
              <h4 className="mt-2 text-2xl font-bold text-emerald-700">
                {money(result.cheapestCost.total)}
              </h4>
              <p className="mt-1 text-sm text-emerald-700">
                {result.cheapestCost.name}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
              <p className="text-sm font-semibold text-blue-800">
                Estimated Monthly Savings
              </p>
              <h4 className="mt-2 text-2xl font-bold text-blue-700">
                {money(estimatedSavings)}
              </h4>
              <p className="mt-1 text-sm text-blue-700">
                Compared with the highest-cost option
              </p>
            </div>
          </div>

          <p className="text-xs leading-5 text-slate-400">
            Estimates use the hackathon rate card, 70% target utilization
            and 30 days (720 hours). Traffic is assumed to repeat daily.
            SaaS assumes suitable ready-made software is available.
            The campus data option selects Private Cloud; Hybrid and
            Community require additional information not collected here.
            These are estimates, not live provider quotations.
          </p>
        </div>
      )}
    </div>
  );
}
