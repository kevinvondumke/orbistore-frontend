export interface User {
  id: string;
  name: string;
  email: string;
  role: "shopper" | "merchant" | "admin";
  tenantId: string | null;
  tenantRole: "owner" | "manager" | "staff" | null;
  avatarUrl?: string;
}
