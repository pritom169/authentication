import { auth } from "@/lib/auth";
import { authenticatedFetch } from "@/lib/api";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const isAdmin = session.roles?.includes("admin");

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center max-w-md">
          <h1 className="text-2xl font-bold text-red-800 mb-2">Access Denied</h1>
          <p className="text-red-600">
            You need the <span className="font-mono font-bold">admin</span> role
            to access this page.
          </p>
          <p className="text-sm text-red-500 mt-2">
            Your roles: {session.roles?.join(", ") || "none"}
          </p>
        </div>
      </div>
    );
  }

  let dashboardData = null;
  let settingsData = null;
  let dashboardError = null;
  let settingsError = null;

  try {
    dashboardData = await authenticatedFetch("/api/admin/dashboard");
  } catch (e) {
    dashboardError = e instanceof Error ? e.message : "Failed to load";
  }

  try {
    settingsData = await authenticatedFetch("/api/admin/settings");
  } catch (e) {
    settingsError = e instanceof Error ? e.message : "Failed to load";
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-3">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <span className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded">
          Admin Only
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Dashboard Stats
          </h2>
          {dashboardError ? (
            <p className="text-red-600 text-sm">{dashboardError}</p>
          ) : dashboardData?.stats ? (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {dashboardData.stats.totalUsers}
                </p>
                <p className="text-xs text-blue-500">Total Users</p>
              </div>
              <div className="bg-green-50 p-4 rounded text-center">
                <p className="text-2xl font-bold text-green-600">
                  {dashboardData.stats.activeToday}
                </p>
                <p className="text-xs text-green-500">Active Today</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {dashboardData.stats.pendingApprovals}
                </p>
                <p className="text-xs text-yellow-500">Pending</p>
              </div>
            </div>
          ) : (
            <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(dashboardData, null, 2)}
            </pre>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            System Settings
          </h2>
          {settingsError ? (
            <p className="text-red-600 text-sm">{settingsError}</p>
          ) : (
            <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(settingsData, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
