import { auth } from "@/lib/auth";
import { authenticatedFetch } from "@/lib/api";
import { redirect } from "next/navigation";
import UserCard from "../components/UserCard";

export default async function ProfilePage() {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin");
  }

  let apiProfile = null;
  let introspection = null;
  let apiError = null;
  let introspectError = null;

  try {
    apiProfile = await authenticatedFetch("/api/profile");
  } catch (e) {
    apiError = e instanceof Error ? e.message : "Failed to load";
  }

  try {
    introspection = await authenticatedFetch("/api/introspect");
  } catch (e) {
    introspectError = e instanceof Error ? e.message : "Failed to introspect";
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Profile</h1>

      <UserCard
        name={session.user?.name}
        email={session.user?.email}
        image={session.user?.image}
        roles={session.roles}
      />

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          OIDC Claims (from Session)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Name", value: session.user?.name },
            { label: "Email", value: session.user?.email },
            { label: "Roles", value: session.roles?.join(", ") },
            { label: "Session Error", value: session.error || "None" },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-gray-500 uppercase">{label}</p>
              <p className="text-sm text-gray-900 font-medium">{value || "N/A"}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          API Profile (from Backend JWT)
        </h2>
        {apiError ? (
          <p className="text-red-600 text-sm">{apiError}</p>
        ) : (
          <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
            {JSON.stringify(apiProfile, null, 2)}
          </pre>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Token Introspection (RFC 7662)
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          The backend calls Keycloak&apos;s token introspection endpoint to
          validate and inspect the access token server-side.
        </p>
        {introspectError ? (
          <p className="text-red-600 text-sm">{introspectError}</p>
        ) : (
          <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(introspection, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
