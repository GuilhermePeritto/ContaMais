export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
}

/** Usuário autenticado anexado ao request. */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
}
