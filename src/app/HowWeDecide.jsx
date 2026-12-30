
"use client";

const serviceModels = [
  {
    name: "IaaS",
    fullName: "Infrastructure as a Service",
    description:
      "Choose IaaS when the application needs control over the operating system, virtual machines and infrastructure.",
    example: "Suitable for custom applications and advanced server configurations.",
  },
  {
    name: "PaaS",
    fullName: "Platform as a Service",
    description:
      "Choose PaaS when developers want to deploy applications without managing the underlying servers.",
    example: "Suitable for web applications and applications with changing traffic.",
  },
  {
    name: "SaaS",
    fullName: "Software as a Service",
    description:
      "Choose SaaS when users need ready-to-use software rather than managing an application infrastructure.",
    example: "Suitable for email, collaboration and business software.",
  },
];

const deploymentModels = [
  {
    name: "Public Cloud",
    description:
      "Cloud infrastructure shared across customers and operated by a cloud provider.",
    rule: "A good option when campus-only data storage is not required.",
  },
  {
    name: "Private Cloud",
    description:
      "Cloud infrastructure dedicated to one organization.",
    rule: "Consider this when data must remain within campus-controlled infrastructure.",
  },
  {
    name: "Hybrid Cloud",
    description:
      "Combines private infrastructure with public cloud services.",
    rule: "Useful when sensitive data stays on campus while other workloads use public cloud.",
  },
  {
    name: "Community Cloud",
    description:
      "Infrastructure shared by organizations with common requirements.",
    rule: "Useful when multiple institutions share security or compliance needs.",
  },
];

export default function HowWeDecide() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-blue-600">
          CLOUDWISE DECISION ENGINE
        </p>
        <h1 className="text-3xl font-bold text-gray-900 mt-2">
          How We Decide
        </h1>
        <p className="text-gray-500 mt-2">
          Understand how CloudWise evaluates workload requirements
          and recommends suitable cloud models.
        </p>
      </div>

      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          1. Cloud Service Models
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {serviceModels.map((model) => (
            <div
              key={model.name}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <div className="text-2xl font-bold text-blue-600">
                {model.name}
              </div>
              <h3 className="font-semibold text-gray-800 mt-2">
                {model.fullName}
              </h3>
              <p className="text-sm text-gray-600 mt-3">
                {model.description}
              </p>
              <div className="mt-4 bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
                {model.example}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          2. Cloud Deployment Models
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {deploymentModels.map((model) => (
            <div
              key={model.name}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <h3 className="text-lg font-bold text-gray-900">
                {model.name}
              </h3>
              <p className="text-sm text-gray-600 mt-2">
                {model.description}
              </p>
              <div className="mt-4 border-l-4 border-blue-500 pl-3 text-sm text-gray-700">
                <strong>Decision rule:</strong> {model.rule}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blue-50 border border-blue-100 rounded-xl p-6">
        <h2 className="text-xl font-bold text-blue-900">
          3. Our Recommendation Process
        </h2>

        <ol className="list-decimal ml-5 mt-4 space-y-3 text-sm text-gray-700">
          <li>Collect workload information, users, traffic and storage.</li>
          <li>Check whether operating-system-level control is required.</li>
          <li>Check whether data must remain on campus.</li>
          <li>Calculate monthly costs for available service models.</li>
          <li>Evaluate scalability, utilization and SLA requirements.</li>
          <li>Present a recommendation with its cost and reasoning.</li>
        </ol>
      </section>

      <p className="text-xs text-gray-500">
        Note: These are decision guidelines. Final recommendations
        should also consider calculated costs, security requirements
        and workload characteristics.
      </p>
    </div>
  );
}
