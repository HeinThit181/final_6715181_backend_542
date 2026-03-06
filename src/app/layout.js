import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ensureIndexes, seedUsers, seedBooks } from "@/lib/ensureIndexes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Library Management System",
  description: "A Next.js Library Management API",
};

// Run once on server startup
let initialized = false;
async function init() {
  if (!initialized) {
    initialized = true;
    await ensureIndexes();
    await seedUsers();
    await seedBooks();
  }
}
init();

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
