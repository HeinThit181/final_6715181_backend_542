// REFERENCE: This file is provided as a user registration example.
// Students must implement authentication and role-based logic as required in the exam.
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "mydefaulyjwtsecret";

export async function OPTIONS(req) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req) {

  try {
    const token = req.cookies.get("token")?.value;
    const user = jwt.verify(token, JWT_SECRET);

    const client = await getClientPromise();
    const db = client.db("library");           // replaced <your-database>

    const email = user.email;

    const profile = await db.collection("users")   // replaced <user-collection>
      .findOne({ email });

    return NextResponse.json(profile, {
      headers: corsHeaders
    });
  }
  catch(error) {
    return NextResponse.json(error.toString(), {
      headers: corsHeaders
    });
  }
}