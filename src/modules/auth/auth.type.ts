export interface LoginData {
  email: string;
  password: string;
}

export const ROLES = {
  ATTENDEE: "attendee",
  ORGANIZER: "organizer",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
