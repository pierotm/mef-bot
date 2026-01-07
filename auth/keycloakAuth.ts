import axios from "axios";

interface KeycloakTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  refresh_expires_in?: number;
  token_type: string;
  scope?: string;
}

let cachedToken: {
  accessToken: string;
  expiresAt: number;
} | null = null;

/**
 * Obtiene un access token válido de Keycloak (MEF)
 * Usa cache en memoria para evitar logins innecesarios
 */
export async function getAccessToken(): Promise<string> {
  // Reusar token si aún es válido (con margen de 1 min)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.accessToken;
  }

  const baseUrl = process.env.KEYCLOAK_BASE_URL!;
  const realm = process.env.KEYCLOAK_REALM!;
  const clientId = process.env.KEYCLOAK_CLIENT_ID!;
  const username = process.env.HOGI_USERNAME!;
  const password = process.env.HOGI_PASSWORD!;

  if (!baseUrl || !realm || !clientId || !username || !password) {
    throw new Error("Variables de entorno de Keycloak incompletas");
  }

  const tokenUrl = `${baseUrl}/auth/realms/${realm}/protocol/openid-connect/token`;

  try {
    const response = await axios.post<KeycloakTokenResponse>(
      tokenUrl,
      new URLSearchParams({
        grant_type: "password",
        client_id: clientId,
        username,
        password,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, expires_in } = response.data;

    // Guardar token en cache
    cachedToken = {
      accessToken: access_token,
      expiresAt: Date.now() + expires_in * 1000,
    };

    return access_token;
  } catch (error: any) {
    console.error("Error autenticando en Keycloak");

    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
    }

    throw new Error("Error al obtener access token de Keycloak");
  }
}