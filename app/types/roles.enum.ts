export enum UserRole {
  SuperAdmin = 'superadmin',
  Admin = 'admin',
  WhInCharge = 'wh_in_charge',
}
export type AuthUser = {
  id: number;
  email: string;
  name?: string;
  roles: UserRole[];
};

export type WhoAmIResponse = {
  data: {
    user: AuthUser;
  };
};
