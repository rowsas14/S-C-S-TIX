export interface UserListItem {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  outlets: string[]; // Names of assigned outlets
}
