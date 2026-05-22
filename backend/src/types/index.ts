import { JWTPayload } from "jose";

export interface KeycloakTokenPayload extends JWTPayload {
  realm_access?: {
    roles: string[];
  };
  resource_access?: Record<
    string,
    {
      roles: string[];
    }
  >;
  preferred_username?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: KeycloakTokenPayload;
      token?: string;
    }
  }
}
