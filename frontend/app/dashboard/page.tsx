import { auth } from "@/lib/auth";
import { authenticatedFetch } from "@/lib/api";
import { redirect } from "next/navigation";
import UserCard from "../components/UserCard";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin");
  }

  let profileData = null;
  let publicData = null;
  let profileError = null;
  let publicError = null;

  try {
    profileData = await authenticatedFetch("/api/profile");
  } catch (e) {
    profileError = e instanceof Error ? e.message : "Failed to load profile";
  }

  try {
    const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";
    const res = await fetch(`${backendUrl}/api/public/message`);
    publicData = await res.json();
  } catch (e) {
    publicError = e instanceof Error ? e.message : "Failed to load public data";
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

      <UserCard
        name={session.user?.name}
        email={session.user?.email}
        image={session.user?.image}
        roles={session.roles}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Public API Response
          </h2>
          {publicError ? (
            <p className="text-red-600 text-sm">{publicError}</p>
          ) : (
            <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(publicData, null, 2)}
            </pre>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Protected API Response
          </h2>
          {profileError ? (
            <p className="text-red-600 text-sm">{profileError}</p>
          ) : (
            <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(profileData, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
