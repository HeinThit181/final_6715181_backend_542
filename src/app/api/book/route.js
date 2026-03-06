// TODO: Students must implement CRUD for Book here, similar to Item.
// Example: GET (list all books), POST (create book)

// import necessary modules and setup as in Item
import { NextResponse } from "next/server";
import { getClientPromise } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import corsHeaders from "@/lib/cors";

export async function OPTIONS(req) {
  return new Response(null, { status: 200, headers: corsHeaders });
}

export async function GET(req) {
  // TODO: Implement list all books

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  const client = await getClientPromise();
  const db = client.db("library");

  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title");
  const author = searchParams.get("author");

  // ADMIN can see all books including deleted; USER cannot see deleted
  let filter = user.role === "ADMIN" ? {} : { status: { $ne: "DELETED" } };

  if (title) {
    filter.title = { $regex: title, $options: "i" };
  }

  if (author) {
    filter.author = { $regex: author, $options: "i" };
  }

  const books = await db.collection("books").find(filter).toArray();

  return NextResponse.json(books, { headers: corsHeaders });
}

export async function POST(req) {
  // TODO: Implement create a new book

  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
  }

  const body = await req.json();

  const client = await getClientPromise();
  const db = client.db("library");

  const book = {
    title: body.title,
    author: body.author,
    quantity: body.quantity,
    location: body.location,
    status: "ACTIVE"
  };

  const result = await db.collection("books").insertOne(book);

  return NextResponse.json({ ...book, _id: result.insertedId }, { headers: corsHeaders });
}
