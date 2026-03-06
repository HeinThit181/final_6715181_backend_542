// import necessary modules and setup as in Item
import { NextResponse } from "next/server";
import { getClientPromise } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import corsHeaders from "@/lib/cors";
import { ObjectId } from "mongodb";

export async function OPTIONS(req) {
  return new Response(null, { status: 200, headers: corsHeaders });
}

export async function GET(req) {
  // TODO: Implement list existing request

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  const client = await getClientPromise();
  const db = client.db("library");

  let filter = {};

  // USER should only see their own requests
  if (user.role === "USER") {
    filter.userId = user.id;
  }

  const requests = await db.collection("borrow").find(filter).toArray();

  return NextResponse.json(requests, { headers: corsHeaders });
}

export async function POST(req) {
  // TODO: Implement create a new request

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  if (user.role !== "USER") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
  }

  const body = await req.json();

  const client = await getClientPromise();
  const db = client.db("library");

  const request = {
    userId: user.id,
    bookId: body.bookId,
    createdAt: new Date(),
    targetDate: body.targetDate,
    status: "INIT"
  };

  const result = await db.collection("borrow").insertOne(request);

  return NextResponse.json({ ...request, _id: result.insertedId }, { headers: corsHeaders });
}

export async function PATCH(req) {
  // Admin updates the status of a borrow request
  // Usage: PATCH /api/borrow?id=<requestId>

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ message: "Missing request id" }, { status: 400, headers: corsHeaders });
  }

  const body = await req.json();
  const VALID_STATUSES = ["INIT", "CLOSE-NO-AVAILABLE-BOOK", "ACCEPTED", "CANCEL-ADMIN", "CANCEL-USER"];

  if (!VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ message: "Invalid status value" }, { status: 400, headers: corsHeaders });
  }

  const client = await getClientPromise();
  const db = client.db("library");

  const result = await db.collection("borrow").updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: body.status } }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ message: "Request not found" }, { status: 404, headers: corsHeaders });
  }

  return NextResponse.json({ message: "Status updated successfully", status: body.status }, { headers: corsHeaders });
}
