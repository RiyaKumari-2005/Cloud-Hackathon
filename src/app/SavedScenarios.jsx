
"use client";

import { useEffect, useState } from "react";

const sampleTraffic = Array(24).fill(20).join(", ");

export default function SavedScenarios() {
  const [scenarios, setScenarios] = useState([]);
  const [name, setName] = useState("");
  const [users, setUsers] = useState(800);
  const [storage, setStorage] = useState(100);
  const [transfer, setTransfer] = useState(200);
  const [traffic, setTraffic] = useState(sampleTraffic);
  const [osControl, setOsControl] = useState("No");
  const [campusData, setCampusData] = useState("No");
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem("cloudwise-scenarios") || "[]"
      );
      if (Array.isArray(saved)) setScenarios(saved);
    } catch {
      setScenarios([]);
    }
  }, []);

  function saveScenario(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const values = traffic.split(",").map((v) => Number(v.trim()));

    if (!name.trim()) {
      setError("Please enter a scenario name.");
      return;
    }

    if (
      values.length !== 24 ||
      values.some((v) => !Number.isFinite(v) || v < 0)
    ) {
      setError("Enter exactly 24 valid, non-negative traffic values.");
      return;
    }

    const scenario = {
      id: crypto.randomUUID(),
      name: name.trim(),
      users: Number(users),
      storage: Number(storage),
      transfer: Number(transfer),
      traffic: values,
      osControl,
      campusData,
      createdAt: new Date().toLocaleString(),
    };

    const updated = [scenario, ...scenarios];

    try {
      window.localStorage.setItem(
        "cloudwise-scenarios",
        JSON.stringify(updated)
      );
      setScenarios(updated);
      setName("");
      setMessage("Scenario saved successfully in this browser.");
    } catch {
      setError("Could not save. Your browser storage may be full.");
    }
  }

  function deleteScenario(id) {
    const updated = scenarios.filter((item) => item.id !== id);

    try {
      window.localStorage.setItem(
        "cloudwise-scenarios",
        JSON.stringify(updated)
      );
      setScenarios(updated);
      if (firstId === id) setFirstId("");
      if (secondId === id) setSecondId("");
      setMessage("Scenario deleted.");
    } catch {
      setError("Could not update browser storage.");
    }
  }

  function compareScenarios() {
    return [
      scenarios.find((item) => item.id === firstId),
      scenarios.find((item) => item.id === secondId),
    ];
  }

  const selected = compareScenarios();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Saved Workload Scenarios
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Save, revisit, and compare startup workload configurations.
        </p>
      </div>

      <form
        onSubmit={saveScenario}
        className="grid gap-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:grid-cols-2"
      >
        <div className="space-y-4">
          <h4 className="font-bold text-slate-900">Scenario Details</h4>

          <label className="block text-sm font-medium">
            Scenario name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: College ERP"
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Number of users
            <input
              type="number"
              min="1"
              value={users}
              onChange={(e) => setUsers(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Storage required (GB)
            <input
              type="number"
              min="0"
              value={storage}
              onChange={(e) => setStorage(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            Monthly data transfer out (GB)
            <input
              type="number"
              min="0"
              value={transfer}
              onChange={(e) => setTransfer(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3"
            />
          </label>
        </div>

        <div className="space-y-4">
          <h4 className="font-bold text-slate-900">Workload Configuration</h4>

          <label className="block text-sm font-medium">
            24 hourly traffic values (requests/second)
            <textarea
              rows={5}
              value={traffic}
              onChange={(e) => setTraffic(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
          </label>

          <label className="block text-sm font-medium">
            OS-level control required?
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

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Save Scenario →
          </button>
        </div>
      </form>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          {message}
        </p>
      )}

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900">Your Scenarios</h4>
            <p className="mt-1 text-sm text-slate-500">
              {scenarios.length} saved scenario(s)
            </p>
          </div>
        </div>

        {scenarios.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            No scenarios saved yet. Add your first scenario using the form above.
          </p>
        ) : (
          <div className="space-y-3">
            {scenarios.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4"
              >
                <div>
                  <h5 className="font-semibold text-slate-900">{item.name}</h5>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.users} users · {item.storage} GB storage ·{" "}
                    {item.transfer} GB transfer
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Saved: {item.createdAt}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    ID: {item.id}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => deleteScenario(item.id)}
                  className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {scenarios.length >= 2 && (
        <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div>
            <h4 className="font-bold text-slate-900">Compare Two Scenarios</h4>
            <p className="mt-1 text-sm text-slate-500">
              Select two different saved workloads.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">
              First scenario
              <select
                value={firstId}
                onChange={(e) => setFirstId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 p-3"
              >
                <option value="">Select scenario</option>
                {scenarios.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Second scenario
              <select
                value={secondId}
                onChange={(e) => setSecondId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 p-3"
              >
                <option value="">Select scenario</option>
                {scenarios.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {firstId && firstId === secondId && (
            <p className="text-sm text-red-600">
              Select two different scenarios to compare.
            </p>
          )}

          {selected[0] && selected[1] && firstId !== secondId && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="p-3">Requirement</th>
                    <th className="p-3">{selected[0].name}</th>
                    <th className="p-3">{selected[1].name}</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Users", selected[0].users, selected[1].users],
                    ["Storage (GB)", selected[0].storage, selected[1].storage],
                    ["Transfer (GB)", selected[0].transfer, selected[1].transfer],
                    [
                      "Peak traffic (req/sec)",
                      Math.max(...selected[0].traffic),
                      Math.max(...selected[1].traffic),
                    ],
                    ["OS control", selected[0].osControl, selected[1].osControl],
                    ["Campus restriction", selected[0].campusData, selected[1].campusData],
                  ].map(([label, a, b]) => (
                    <tr key={label} className="border-b border-slate-100">
                      <td className="p-3 font-medium text-slate-600">{label}</td>
                      <td className="p-3">{a}</td>
                      <td className="p-3">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <p className="text-xs leading-5 text-slate-400">
        Current version stores scenarios in this browser only. They are not
        uploaded to a cloud database and cannot yet be shared with another user.
      </p>
    </div>
  );
}
