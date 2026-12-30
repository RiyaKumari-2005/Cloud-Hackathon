
"use client";

import { useState } from "react";

const providers = [
  {
    name: "AWS",
    fullName: "Amazon Web Services",
    color: "#f59e0b",
    compute: "Amazon EC2, Lambda",
    storage: "Amazon S3, EBS",
    scalability: "Auto Scaling and Elastic Load Balancing",
    useCases: "Startups, enterprise applications, IoT and AI",
    cost: 50,
  },
  {
    name: "Azure",
    fullName: "Microsoft Azure",
    color: "#38bdf8",
    compute: "Azure Virtual Machines, Functions",
    storage: "Azure Blob Storage, Disk Storage",
    scalability: "Virtual Machine Scale Sets",
    useCases: "Microsoft applications, hybrid cloud and enterprise",
    cost: 55,
  },
  {
    name: "Google Cloud",
    fullName: "Google Cloud Platform",
    color: "#34a853",
    compute: "Compute Engine, Cloud Run",
    storage: "Cloud Storage, Persistent Disk",
    scalability: "Managed Instance Groups and autoscaling",
    useCases: "AI/ML, data analytics and container applications",
    cost: 48,
  },
];

export default function CloudProviderComparison() {
  const [users, setUsers] = useState(1000);

  return (
    <section className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          Cloud Provider Comparison
        </h2>
        <p className="text-gray-500 mt-2">
          Compare AWS, Microsoft Azure and Google Cloud.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-900 border rounded-xl p-5">
        <label className="font-semibold block mb-3">
          Estimated Monthly Users: {users.toLocaleString()}
        </label>

        <input
          type="range"
          min="100"
          max="10000"
          step="100"
          value={users}
          onChange={(e) => setUsers(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {providers.map((provider) => {
          const estimatedCost = Math.round(
            provider.cost * (users / 1000)
          );

          return (
            <div
              key={provider.name}
              className="bg-white dark:bg-gray-900 border rounded-xl p-5 shadow-sm"
            >
              <div
                className="h-1.5 rounded-full mb-4"
                style={{ backgroundColor: provider.color }}
              />

              <h3 className="text-xl font-bold">
                {provider.name}
              </h3>

              <p className="text-sm text-gray-500 mb-4">
                {provider.fullName}
              </p>

              <p className="text-sm text-gray-500">
                Estimated Monthly Cost
              </p>

              <p className="text-3xl font-bold my-2">
                ${estimatedCost}
              </p>

              <hr className="my-4" />

              <div className="space-y-4 text-sm">
                <div>
                  <strong>Compute Services</strong>
                  <p className="text-gray-500 mt-1">
                    {provider.compute}
                  </p>
                </div>

                <div>
                  <strong>Storage Services</strong>
                  <p className="text-gray-500 mt-1">
                    {provider.storage}
                  </p>
                </div>

                <div>
                  <strong>Scalability</strong>
                  <p className="text-gray-500 mt-1">
                    {provider.scalability}
                  </p>
                </div>

                <div>
                  <strong>Best Use Cases</strong>
                  <p className="text-gray-500 mt-1">
                    {provider.useCases}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 rounded-xl p-5">
        <h3 className="font-bold text-lg mb-2">
          CloudWise Recommendation
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Google Cloud has the lowest illustrative estimated cost
          in this comparison. AWS and Azure offer different
          advantages depending on workload requirements.
          Always verify actual provider pricing before deployment.
        </p>
      </div>
    </section>
  );
}
