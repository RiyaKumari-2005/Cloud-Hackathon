
import { Suspense } from "react";
import ScenarioDetailsClient from "./ScenarioDetailsClient";

export default function ScenarioDetailsPage({ params }) {
  return (
    <Suspense fallback={<div style={{ padding: "40px" }}>Loading scenario...</div>}>
      <ScenarioContent params={params} />
    </Suspense>
  );
}

async function ScenarioContent({ params }) {
  const { id } = await params;

  return <ScenarioDetailsClient id={id} />;
}
