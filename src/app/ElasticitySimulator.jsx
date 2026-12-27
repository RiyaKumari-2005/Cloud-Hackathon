
"use client";

import { useState } from "react";

const sampleTraffic = [
  20, 15, 10, 10, 15, 25, 40, 60,
  90, 120, 150, 180, 200, 180, 160, 140,
  120, 100, 80, 60, 50, 40, 30, 25,
];

const vmTypes = {
  Small: { capacity: 100, rate: 4 },
  Medium: { capacity: 200, rate: 8 },
  Large: { capacity: 400, rate: 16 },
};

export default function ElasticitySimulator() {
  const [traffic, setTraffic] = useState(sampleTraffic.join(", "));
  const [vmType, setVmType] = useState("Small");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const money = (value) =>
    "₹" + Math.round(value).toLocaleString("en-IN");

  function simulate(e) {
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

    const { capacity, rate } = vmTypes[vmType];
    const effectiveCapacity = capacity * 0.7;

    // Required instances for each hour.
    const required = values.map((requests) =>
      Math.max(1, Math.ceil(requests / effectiveCapacity))
    );

    // Fixed provisioning: peak number of instances for all 720 hours.
    const fixedInstances = Math.max(...required);
    const fixedMonthlyCost = fixedInstances * rate * 720;

    // Auto-scaling: requested capacity becomes available in the next hour.
    // At the beginning of each day, one minimum instance is available.
    const provisioned = required.map((_, hour) =>
      hour === 0 ? 1 : required[hour - 1]
    );

    const hourlyData = values.map((requests, hour) => {
      const availableInstances = provisioned[hour];
      const availableCapacity = availableInstances * effectiveCapacity;
      const isBreach = requests > availableCapacity;

      return {
        hour,
        requests,
        required: required[hour],
        provisioned: availableInstances,
        capacity: availableCapacity,
        breach: isBreach,
      };
    });

    const autoDailyCost = provisioned.reduce(
      (sum, count) => sum + count * rate,
      0
    );

    const autoMonthlyCost = autoDailyCost * 30;
    const savings = fixedMonthlyCost - autoMonthlyCost;

    const totalCapacity = hourlyData.reduce(
      (sum, item) => sum + item.capacity,
      0
    );

    const unusedCapacity = hourlyData.reduce(
      (sum, item) =>
        sum + Math.max(0, item.capacity - item.requests),
      0
    );

    const wastePercentage =
      totalCapacity > 0
        ? (unusedCapacity / totalCapacity) * 100
        : 0;

    const breaches = hourlyData.filter((item) => item.breach);

    setResults({
      hourlyData,
      fixedInstances,
      fixedMonthlyCost,
      autoMonthlyCost,
      savings,
      wastePercentage,
      breaches,
      capacity,
      effectiveCapacity,
      rate,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Elasticity Simulator
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Compare fixed server provisioning with hourly auto-scaling.
        </p>
      </div>

      <form
        onSubmit={simulate}
        className="grid gap-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:grid-cols-2"
      >
        <div>
          <h4 className="font-bold text-slate-900">Traffic Configuration</h4>
          <p className="mt-2 text-sm text-slate-500">
            Enter 24 hourly traffic values in requests per second.
          </p>

          <textarea
            rows={7}
            value={traffic}
            onChange={(e) => setTraffic(e.target.value)}
            className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          <button
            type="button"
            onClick={() => setTraffic(sampleTraffic.join(", "))}
            className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm"
          >
            Reset sample traffic
          </button>
        </div>

        <div className="space-y-5">
          <h4 className="font-bold text-slate-900">Server Configuration</h4>

          <label className="block text-sm font-medium">
            Select VM size
            <select
              value={vmType}
              onChange={(e) => setVmType(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            >
              <option value="Small">Small - 2 vCPU - ₹4/hour</option>
              <option value="Medium">Medium - 4 vCPU - ₹8/hour</option>
              <option value="Large">Large - 8 vCPU - ₹16/hour</option>
            </select>
          </label>

          <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
            <p>Target utilization: <b>70%</b></p>
            <p className="mt-2">
              Effective capacity:{" "}
              <b>{vmTypes[vmType].capacity * 0.7} requests/second</b>
            </p>
            <p className="mt-2">Minimum instances: <b>1</b></p>
            <p className="mt-2">Scale-up delay: <b>1 hour</b></p>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Run Elasticity Simulation →
          </button>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </form>

      {results && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Fixed monthly cost</p>
              <h3 className="mt-3 text-2xl font-bold">
                {money(results.fixedMonthlyCost)}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                {results.fixedInstances} instances for 720 hours
              </p>
            </div>

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Auto-scaled monthly cost</p>
              <h3 className="mt-3 text-2xl font-bold text-blue-600">
                {money(results.autoMonthlyCost)}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                Based on hourly provisioning
              </p>
            </div>

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Money saved</p>
              <h3 className={`mt-3 text-2xl font-bold ${
                results.savings >= 0 ? "text-emerald-600" : "text-red-600"
              }`}>
                {money(results.savings)}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                {results.savings >= 0 ? "Savings" : "Additional cost"} versus fixed
              </p>
            </div>

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Over-provisioning waste</p>
              <h3 className="mt-3 text-2xl font-bold text-amber-600">
                {results.wastePercentage.toFixed(1)}%
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                Unused provisioned capacity
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h4 className="font-bold text-slate-900">
              Hourly Scaling Chart
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Required instances versus instances actually available.
            </p>

            <div className="mt-6 space-y-4">
              {results.hourlyData.map((item) => (
                <div key={item.hour}>
                  <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700">
                      {String(item.hour).padStart(2, "0")}:00
                    </span>
                    <span className="text-slate-500">
                      Required: {item.required} · Available: {item.provisioned}
                      {item.breach ? " · SLA breach" : ""}
                    </span>
                  </div>

                  <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{
                        width: `${(item.required / results.fixedInstances) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        item.breach ? "bg-red-500" : "bg-emerald-500"
                      }`}
                      style={{
                        width: `${(item.provisioned / results.fixedInstances) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-5 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-blue-600" /> Required
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-emerald-500" /> Available
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-red-500" /> Insufficient capacity
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h4 className="font-bold text-slate-900">
              SLA Breach Analysis
            </h4>

            <p className="mt-2 text-sm text-slate-500">
              {results.breaches.length} of 24 hours have insufficient available
              capacity because of the one-hour scaling delay.
            </p>

            {results.breaches.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {results.breaches.map((item) => (
                  <span
                    key={item.hour}
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
                  >
                    {String(item.hour).padStart(2, "0")}:00
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                No SLA breach hours in this traffic pattern.
              </p>
            )}
          </div>

          <p className="text-xs leading-5 text-slate-400">
            Simulation assumptions: traffic repeats daily for 30 days;
            auto-scaling starts each day with one instance; requested capacity
            becomes available in the following hour. Scale-down is also modeled
            with a one-hour delay. Costs are compute-only and exclude storage
            and data transfer. Waste is unused provisioned capacity divided
            by total provisioned capacity.
          </p>
        </>
      )}
    </div>
  );
}
