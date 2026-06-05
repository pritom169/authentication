import NextAuth from "next-auth";
import Keycloak from "next-auth/providers/keycloak";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    roles?: string[];
    error?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    roles?: string[];
    error?: string;
  }
}

// In Docker, the browser reaches Keycloak at localhost:8080 while this server
// (the Next.js container) reaches it at keycloak:8080. So the front-channel
// authorization redirect must use the public host, while the server-side
// backchannel (discovery, token, userinfo, JWKS) must use the internal host.
// `issuer` stays public so the id_token `iss` validates against what the
// browser-issued token actually contains.
const PUBLIC_ISSUER = process.env.AUTH_KEYCLOAK_ISSUER!;
const INTERNAL_ISSUER =
  process.env.AUTH_KEYCLOAK_INTERNAL_ISSUER ?? PUBLIC_ISSUER;

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Keycloak({
      clientId: process.env.AUTH_KEYCLOAK_ID!,
      clientSecret: process.env.AUTH_KEYCLOAK_SECRET!,
      issuer: PUBLIC_ISSUER,
      wellKnown: `${INTERNAL_ISSUER}/.well-known/openid-configuration`,
      authorization: {
        url: `${PUBLIC_ISSUER}/protocol/openid-connect/auth`,
        params: { scope: "openid email profile" },
      },
      token: `${INTERNAL_ISSUER}/protocol/openid-connect/token`,
      userinfo: `${INTERNAL_ISSUER}/protocol/openid-connect/userinfo`,
      jwks_endpoint: `${INTERNAL_ISSUER}/protocol/openid-connect/certs`,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account }) {
      // On initial sign in, save the tokens
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;

        // Extract roles from the access token
        try {
          const payload = JSON.parse(
            Buffer.from(account.access_token!.split(".")[1], "base64").toString()
          );
          token.roles = payload.realm_access?.roles ?? [];
        } catch {
          token.roles = [];
        }

        return token;
      }

      // Return token if not expired
      if (token.expiresAt && Date.now() < token.expiresAt * 1000) {
        return token;
      }

      // Refresh the access token
      if (token.refreshToken) {
        try {
          const response = await fetch(
            `${INTERNAL_ISSUER}/protocol/openid-connect/token`,
            {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({
                grant_type: "refresh_token",
                client_id: process.env.AUTH_KEYCLOAK_ID!,
                client_secret: process.env.AUTH_KEYCLOAK_SECRET!,
                refresh_token: token.refreshToken,
              }),
            }
          );

          const tokens = await response.json();

          if (!response.ok) throw tokens;

          token.accessToken = tokens.access_token;
          token.refreshToken = tokens.refresh_token ?? token.refreshToken;
          token.expiresAt = Math.floor(Date.now() / 1000 + tokens.expires_in);

          // Re-extract roles
          try {
            const payload = JSON.parse(
              Buffer.from(tokens.access_token.split(".")[1], "base64").toString()
            );
            token.roles = payload.realm_access?.roles ?? [];
          } catch {
            token.roles = [];
          }

          return token;
        } catch (error) {
          console.error("Error refreshing access token:", error);
          return { ...token, error: "RefreshTokenError" };
        }
      }

      return token;
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.roles = token.roles;
      session.error = token.error;
      return session;
    },
  },
  events: {
    async signOut(message) {
      // Keycloak end-session endpoint for back-channel logout
      if ("token" in message && message.token?.refreshToken) {
        try {
          await fetch(
            `${INTERNAL_ISSUER}/protocol/openid-connect/logout`,
            {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({
                client_id: process.env.AUTH_KEYCLOAK_ID!,
                client_secret: process.env.AUTH_KEYCLOAK_SECRET!,
                refresh_token: message.token.refreshToken,
              }),
            }
          );
        } catch (error) {
          console.error("Error during Keycloak logout:", error);
        }
      }
    },
  },
});
