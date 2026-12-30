
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

// GET: Fetch one scenario using its UUID
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const client = await clientPromise;
    const db = client.db("cloudwise");

    const scenario = await db.collection("scenarios").findOne({ id });

    if (!scenario) {
      return NextResponse.json(
        { success: false, message: "Scenario not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      scenario: {
        ...scenario,
        _id: scenario._id.toString(),
      },
    });
  } catch (error) {
    console.error("Scenario fetch error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch scenario." },
      { status: 500 }
    );
  }
}

// PUT: Update an existing scenario using its UUID
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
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
      return NextResponse.json(
        { success: false, error: "Enter a scenario name (maximum 100 characters)." },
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
      return NextResponse.json(
        { success: false, error: "Invalid workload details." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(traffic) ||
      traffic.length !== 24 ||
      traffic.some((value) => !Number.isFinite(value) || value < 0)
    ) {
      return NextResponse.json(
        { success: false, error: "Enter exactly 24 valid traffic values." },
        { status: 400 }
      );
    }

    if (
      !["Yes", "No"].includes(osControl) ||
      !["Yes", "No"].includes(campusData)
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid business requirements." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("cloudwise");

    const result = await db.collection("scenarios").updateOne(
      { id },
      {
        $set: {
          name: name.trim(),
          users,
          storage,
          transfer,
          traffic,
          osControl,
          campusData,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Scenario not found." },
        { status: 404 }
      );
    }

    const updatedScenario = await db.collection("scenarios").findOne({ id });

    return NextResponse.json({
      success: true,
      message: "Scenario updated successfully.",
      scenario: {
        ...updatedScenario,
        _id: updatedScenario._id.toString(),
      },
    });
  } catch (error) {
    console.error("Scenario update error:", error);

    return NextResponse.json(
      { success: false, error: "Could not update scenario." },
      { status: 500 }
    );
  }
}
