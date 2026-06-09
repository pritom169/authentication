"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import RoleBadge from "./RoleBadge";

export default function Navbar() {
  const { data: session, status } = useSession();
  const isAdmin = session?.roles?.includes("admin");

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold text-blue-400">
              Auth Demo
            </Link>
            {status === "authenticated" && (
              <div className="flex space-x-4">
                <Link
                  href="/dashboard"
                  className="text-gray-300 hover:text-white transition"
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  className="text-gray-300 hover:text-white transition"
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="text-gray-300 hover:text-white transition"
                  >
                    Admin
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {status === "authenticated" ? (
              <>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-300">
                    {session.user?.name || session.user?.email}
                  </span>
                  <RoleBadge roles={session.roles} />
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm transition"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => signIn("keycloak")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
