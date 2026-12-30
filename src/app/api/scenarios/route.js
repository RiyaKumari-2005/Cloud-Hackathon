
import clientPromise from "@/lib/mongodb";
// GET: Fetch all saved scenarios
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("cloudwise");

    const scenarios = await db
      .collection("scenarios")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return Response.json({
      success: true,
      scenarios,
    });
  } catch (error) {
    console.error("Fetch scenarios error:", error);

    return Response.json(
      { success: false, error: "Could not fetch scenarios." },
      { status: 500 }
    );
  }
}

// POST: Save a new scenario
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      name,
      users,
      storage,
      transfer,
      traffic,
      osControl,
      campusData,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return Response.json(
        { error: "Enter a scenario name (maximum 100 characters)." },
        { status: 400 }
      );
    }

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
        (value) => !Number.isFinite(value) || value < 0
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

    const scenario = {
      id: crypto.randomUUID(),
      name: name.trim(),
      users,
      storage,
      transfer,
      traffic,
      osControl,
      campusData,
      createdAt: new Date(),
    };

    const client = await clientPromise;
    const db = client.db("cloudwise");

    await db.collection("scenarios").insertOne(scenario);

    return Response.json(
      {
        success: true,
        message: "Scenario saved successfully.",
        scenario,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save scenario error:", error);

    return Response.json(
      { success: false, error: "Could not save scenario." },
      { status: 500 }
    );
  }
}

// DELETE: Remove a saved scenario
export async function DELETE(request) {
  try {
    const body = await request.json();
    const { id } = body;

    if (typeof id !== "string" || !id.trim()) {
      return Response.json(
        { error: "A valid scenario ID is required." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("cloudwise");

    const result = await db
      .collection("scenarios")
      .deleteOne({ id });

    if (result.deletedCount === 0) {
      return Response.json(
        { error: "Scenario not found." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Scenario deleted successfully.",
    });
  } catch (error) {
    console.error("Delete scenario error:", error);

    return Response.json(
      { error: "Could not delete scenario." },
      { status: 500 }
    );
  }
}

