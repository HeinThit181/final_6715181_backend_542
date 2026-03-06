// TODO: Students must implement CRUD for Book here, similar to Item.
// Example: GET (get book by id), PATCH (update), DELETE (remove)

// import necessary modules and setup as in Item
import { NextResponse } from "next/server";
import { getClientPromise } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/lib/auth";
import corsHeaders from "@/lib/cors";

export async function OPTIONS(req) {
  return new Response(null, { status: 200, headers: corsHeaders });
}

export async function GET(req, context) {
  // TODO: Implement get book by id

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  const { id } = await context.params; // Next.js 15+: params is async

  const client = await getClientPromise();
  const db = client.db("library");

  const book = await db
    .collection("books")
    .findOne({ _id: new ObjectId(id) });

  if (!book) {
    return NextResponse.json({ message: "Book not found" }, { status: 404, headers: corsHeaders });
  }

  if (book.status === "DELETED" && user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
  }

  return NextResponse.json(book, { headers: corsHeaders });
}

export async function PATCH(req, context) {
  // TODO: Implement update book by id

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
  }

  const { id } = await context.params; // Next.js 15+: params is async
  const body = await req.json();

  const client = await getClientPromise();
  const db = client.db("library");

  // Only update fields that are explicitly provided — skip undefined to avoid overwriting DB data
  const updateFields = {};
  if (body.title !== undefined) updateFields.title = body.title;
  if (body.author !== undefined) updateFields.author = body.author;
  if (body.quantity !== undefined) updateFields.quantity = body.quantity;
  if (body.location !== undefined) updateFields.location = body.location;
  if (body.status !== undefined) updateFields.status = body.status;

  if (Object.keys(updateFields).length === 0) {
    return NextResponse.json({ message: "No fields to update" }, { status: 400, headers: corsHeaders });
  }

  const result = await db.collection("books").updateOne(
    { _id: new ObjectId(id) },
    { $set: updateFields }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ message: "Book not found" }, { status: 404, headers: corsHeaders });
  }

  return NextResponse.json({ message: "Book updated successfully" }, { headers: corsHeaders });
}

export async function DELETE(req, context) {
  // TODO: Implement delete book by id

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
  }

  const { id } = await context.params; // Next.js 15+: params is async

  const client = await getClientPromise();
  const db = client.db("library");

  await db.collection("books").updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: "DELETED" } }
  );

  return NextResponse.json({ message: "Book deleted (soft delete)" }, { headers: corsHeaders });
}
