import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          OAuth + OIDC + Keycloak
        </h1>
        <p className="text-xl text-gray-600 mb-2">
          Full-stack authentication demo
        </p>
        <p className="text-gray-500 mb-8">
          Authorization Code + PKCE | Role-Based Access Control | Token
          Introspection | Refresh Tokens
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {session ? (
            <Link
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              href="/api/auth/signin"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition"
            >
              Sign In with Keycloak
            </Link>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">OAuth 2.0 + PKCE</h3>
            <p className="text-sm text-gray-600">
              Secure Authorization Code flow with Proof Key for Code Exchange.
              Tokens never exposed to the browser.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">RBAC</h3>
            <p className="text-sm text-gray-600">
              Keycloak realm roles mapped to API permissions. Admin and user
              roles enforced on backend.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">Token Introspection</h3>
            <p className="text-sm text-gray-600">
              RFC 7662 token introspection with Keycloak. JWT validation via
              JWKS and refresh token rotation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
