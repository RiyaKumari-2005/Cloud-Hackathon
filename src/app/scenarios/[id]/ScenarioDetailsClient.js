
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ScenarioDetailsClient({ id }) {
  const router = useRouter();

  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchScenario() {
      try {
        const response = await fetch(`/api/scenarios/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Scenario not found");
        }

        setScenario(data.scenario);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchScenario();
  }, [id]);

  if (loading) {
    return <main style={{ padding: "40px" }}>Loading scenario...</main>;
  }

  if (error) {
    return (
      <main style={{ padding: "40px" }}>
        <h2>Error: {error}</h2>
        <button onClick={() => router.back()}>Go Back</button>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: "40px",
      background: "#f4f7fb",
      color: "#172033"
    }}>
      <button
        onClick={() => router.back()}
        style={{
          padding: "10px 18px",
          borderRadius: "8px",
          border: "none",
          background: "#1d4ed8",
          color: "white",
          cursor: "pointer",
          marginBottom: "25px"
        }}
      >
        ← Back
      </button>

      <h1>{scenario.name}</h1>
      <p>CloudWise Scenario Details</p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "20px",
        marginTop: "30px"
      }}>
        {[
          ["Total Users", scenario.users],
          ["Storage", `${scenario.storage} GB`],
          ["Data Transfer", `${scenario.transfer} GB`],
          ["OS Control", scenario.osControl],
          ["Campus Data", scenario.campusData]
        ].map(([label, value]) => (
          <div key={label} style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 8px #00000010"
          }}>
            <p style={{ color: "#64748b" }}>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <section style={{
        marginTop: "30px",
        padding: "25px",
        background: "white",
        borderRadius: "12px"
      }}>
        <h2>Traffic Information</h2>
        <p>Traffic data points: {scenario.traffic?.length || 0}</p>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          marginTop: "15px"
        }}>
          {scenario.traffic?.map((value, index) => (
            <div key={index} style={{
              background: "#dbeafe",
              padding: "12px",
              borderRadius: "8px"
            }}>
              {index + 1}: {value}
            </div>
          ))}
        </div>
      </section>

      <p style={{ marginTop: "25px", color: "#64748b" }}>
        Created: {new Date(scenario.createdAt).toLocaleString()}
      </p>
    </main>
  );
}
