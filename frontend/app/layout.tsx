import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "./components/SessionProvider";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "Auth Demo - OAuth + OIDC + Keycloak",
  description:
    "Full-stack authentication demo with OAuth 2.0, OpenID Connect, and Keycloak",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <SessionProvider>
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
