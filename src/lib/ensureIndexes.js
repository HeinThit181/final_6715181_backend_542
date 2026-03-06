
// REFERENCE: This file is provided as an example for creating indexes.
// Students must add a similar index for the Book collection as required in the exam.
import { getClientPromise } from "@/lib/mongodb";
import bcrypt from "bcrypt";

export async function ensureIndexes() {
  const client = await getClientPromise();
  const db = client.db("library");

  // User collection indexes
  const userCollection = db.collection("users");
  await userCollection.createIndex({ username: 1 }, { unique: true });
  await userCollection.createIndex({ email: 1 }, { unique: true });

  // Book collection indexes for search filtering
  const bookCollection = db.collection("books");
  await bookCollection.createIndex({ title: 1 });
  await bookCollection.createIndex({ author: 1 });
}

export async function seedUsers() {
  const client = await getClientPromise();
  const db = client.db("library");
  const users = db.collection("users");

  const testUsers = [
    {
      username: "admin",
      email: "admin@test.com",
      password: "admin123",
      firstname: "Admin",
      lastname: "User",
      role: "ADMIN",
      status: "ACTIVE"
    },
    {
      username: "user",
      email: "user@test.com",
      password: "user123",
      firstname: "Normal",
      lastname: "User",
      role: "USER",
      status: "ACTIVE"
    }
  ];

  for (const u of testUsers) {
    const exists = await users.findOne({ email: u.email });
    if (!exists) {
      await users.insertOne({
        ...u,
        password: await bcrypt.hash(u.password, 10)
      });
    }
  }
}

export async function seedBooks() {
  const client = await getClientPromise();
  const db = client.db("library");
  const books = db.collection("books");

  // Only seed if the collection is empty
  const count = await books.countDocuments();
  if (count > 0) return;

  const sampleBooks = [
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", quantity: 5, location: "Shelf A1", status: "ACTIVE" },
    { title: "To Kill a Mockingbird", author: "Harper Lee", quantity: 3, location: "Shelf A2", status: "ACTIVE" },
    { title: "1984", author: "George Orwell", quantity: 7, location: "Shelf B1", status: "ACTIVE" },
    { title: "The Catcher in the Rye", author: "J.D. Salinger", quantity: 4, location: "Shelf B2", status: "ACTIVE" },
    { title: "Pride and Prejudice", author: "Jane Austen", quantity: 6, location: "Shelf C1", status: "ACTIVE" },
    { title: "The Hobbit", author: "J.R.R. Tolkien", quantity: 8, location: "Shelf C2", status: "ACTIVE" },
    { title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling", quantity: 10, location: "Shelf D1", status: "ACTIVE" },
    { title: "The Alchemist", author: "Paulo Coelho", quantity: 5, location: "Shelf D2", status: "ACTIVE" },
  ];

  await books.insertMany(sampleBooks);
}