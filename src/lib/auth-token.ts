let accessToken: string | null = null;
let sessionVersion = 0;

export const tokenService = {
  getToken(): string | null {
    return accessToken;
  },

  setToken(token: string): void {
    accessToken = token;
    sessionVersion += 1;
  },

  clearToken(): void {
    accessToken = null;
    sessionVersion += 1;
  },

  getSessionVersion(): number {
    return sessionVersion;
  },
};
