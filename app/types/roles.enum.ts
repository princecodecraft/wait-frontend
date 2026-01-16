export enum UserRole {
  SuperAdmin = 'superadmin',
  Admin = 'admin',
  WhInCharge = 'warehouse-incharge',
}
export type AuthUser = {
  id: number;
  email: string;
  name?: string;
  roles: UserRole[];
  permissions: string[];
};

export type WhoAmIResponse = {
  data: {
    user: AuthUser;
  };
};
