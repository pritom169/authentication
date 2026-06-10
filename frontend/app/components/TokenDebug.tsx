"use client";

import { useSession } from "next-auth/react";

export default function TokenDebug() {
  const { data: session } = useSession();

  if (process.env.NODE_ENV !== "development") return null;
  if (!session) return null;

  let tokenPayload: Record<string, unknown> | null = null;
  if (session.accessToken) {
    try {
      tokenPayload = JSON.parse(
        Buffer.from(session.accessToken.split(".")[1], "base64").toString()
      );
    } catch {
      // ignore parse errors
    }
  }

  return (
    <div className="mt-8 bg-gray-800 rounded-lg p-4">
      <h3 className="text-sm font-mono text-gray-400 mb-2">
        Token Debug (dev only)
      </h3>
      <div className="space-y-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Session Roles</p>
          <pre className="text-xs text-green-400 overflow-auto">
            {JSON.stringify(session.roles, null, 2)}
          </pre>
        </div>
        {tokenPayload && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Access Token Claims</p>
            <pre className="text-xs text-green-400 overflow-auto max-h-64">
              {JSON.stringify(tokenPayload, null, 2)}
            </pre>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-500 mb-1">Token Expires At</p>
          <p className="text-xs text-yellow-400">
            {tokenPayload?.exp
              ? new Date((tokenPayload.exp as number) * 1000).toLocaleString()
              : "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
}
