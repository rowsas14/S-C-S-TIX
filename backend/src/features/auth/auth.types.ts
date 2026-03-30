export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  outlets: { id: number; name: string }[];
  outletIds: number[];
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}
