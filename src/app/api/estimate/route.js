
const vmTypes = [
  { name: "Small VM", capacity: 100, rate: 4 },
  { name: "Medium VM", capacity: 200, rate: 8 },
  { name: "Large VM", capacity: 400, rate: 16 },
];

const HOURS_PER_MONTH = 720;
const DAYS_PER_MONTH = 30;
const UTILIZATION = 0.7;

function getCheapestVM(requests) {
  return vmTypes
    .map((vm) => {
      const instances = Math.max(
        1,
        Math.ceil(requests / (vm.capacity * UTILIZATION))
      );

      return {
        ...vm,
        instances,
        cost: instances * vm.rate,
      };
    })
    .sort((a, b) => a.cost - b.cost)[0];
}

function makeCost(name, compute, storageCost, transferCost) {
  return {
    name,
    compute: Number(compute.toFixed(2)),
    storage: Number(storageCost.toFixed(2)),
    transfer: Number(transferCost.toFixed(2)),
    total: Number(
      (compute + storageCost + transferCost).toFixed(2)
    ),
  };
}

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      users,
      storage,
      transfer,
      traffic,
      osControl,
      campusData,
    } = body;

    // Validate input
    if (
      !Number.isFinite(users) ||
      users < 1 ||
      !Number.isFinite(storage) ||
      storage < 0 ||
      !Number.isFinite(transfer) ||
      transfer < 0
    ) {
      return Response.json(
        { error: "Invalid workload details." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(traffic) ||
      traffic.length !== 24 ||
      traffic.some(
        (value) =>
          !Number.isFinite(value) || value < 0
      )
    ) {
      return Response.json(
        { error: "Enter exactly 24 valid traffic values." },
        { status: 400 }
      );
    }

    if (
      !["Yes", "No"].includes(osControl) ||
      !["Yes", "No"].includes(campusData)
    ) {
      return Response.json(
        { error: "Invalid business requirements." },
        { status: 400 }
      );
    }

    // Traffic calculations
    const peak = Math.max(...traffic);

    const average =
      traffic.reduce((sum, value) => sum + value, 0) / 24;

    // Monthly storage and transfer costs
    const storageCost = storage * 2;
    const transferCost = transfer * 5;

    // 1. On-demand IaaS
    const onDemandCompute =
      traffic.reduce((total, requests) => {
        return total + getCheapestVM(requests).cost;
      }, 0) * DAYS_PER_MONTH;

    // 2. Reserved IaaS
    const reservedVM = getCheapestVM(peak);

    const reservedCompute =
      reservedVM.rate *
      reservedVM.instances *
      0.6 *
      HOURS_PER_MONTH;

    // 3. PaaS
    const paasCompute =
      traffic.reduce((total, requests) => {
        const instances = Math.max(
          1,
          Math.ceil(requests / (150 * UTILIZATION))
        );

        return total + instances * 6;
      }, 0) * DAYS_PER_MONTH;

    // 4. SaaS
    const saasCompute = users * 150;

    // 5. On-premise
    const onPremiseCompute = 240000 / 36 + 3000;

    // Cost breakdown
    const costs = [
      makeCost(
        "On-Demand IaaS",
        onDemandCompute,
        storageCost,
        transferCost
      ),
      makeCost(
        "Reserved IaaS",
        reservedCompute,
        storageCost,
        transferCost
      ),
      makeCost(
        "PaaS",
        paasCompute,
        storageCost,
        transferCost
      ),
      makeCost(
        "SaaS",
        saasCompute,
        storageCost,
        transferCost
      ),
      makeCost(
        "On-Premise",
        onPremiseCompute,
        storageCost,
        transferCost
      ),
    ];

    // Find the cheapest overall option
    const cheapestOption = costs.reduce((best, current) =>
      current.total < best.total ? current : best
    ).name;

    // Service model recommendation
    const iaasCost = Math.min(
      costs[0].total,
      costs[1].total
    );

    let service;
    let serviceReason;

    if (osControl === "Yes") {
      service = "IaaS";
      serviceReason =
        "IaaS is recommended because your workload requires OS-level control over the infrastructure.";
    } else {
      const serviceOptions = [
        { name: "IaaS", cost: iaasCost },
        { name: "PaaS", cost: costs[2].total },
        { name: "SaaS", cost: costs[3].total },
      ];

      serviceOptions.sort((a, b) => a.cost - b.cost);

      service = serviceOptions[0].name;

      serviceReason =
        `${service} is recommended because it has the lowest estimated monthly cost among the evaluated cloud service models.`;
    }

    // Deployment model recommendation
    const deployment =
      campusData === "Yes" ? "Private Cloud" : "Public Cloud";

    const deploymentReason =
      campusData === "Yes"
        ? "Private Cloud is recommended because your data must remain on campus."
        : "Public Cloud is recommended because there is no requirement to keep data on campus.";

    return Response.json({
      success: true,
      costs,
      cheapestOption,
      recommendation: {
        service,
        serviceReason,
        deployment,
        deploymentReason,
      },
      traffic: {
        peak,
        average: Number(average.toFixed(2)),
      },
      reservedConfiguration: {
        vm: reservedVM.name,
        instances: reservedVM.instances,
      },
    });
  } catch (error) {
    console.error("Estimate API error:", error);

    return Response.json(
      { error: "Unable to calculate cloud estimate." },
      { status: 500 }
    );
  }
}
