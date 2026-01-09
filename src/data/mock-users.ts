import type { User } from "@/types";

export const mockUsers: User[] = [
  {
    id: "usr_001",
    email: "alex.morgan@example.com",
    firstName: "Alex",
    lastName: "Morgan",
    role: "investor",
    createdAt: "2024-01-15T10:30:00Z",
    organization: "Morgan Capital Partners",
    verified: true,
    reputationScore: 5,
    reputationLevel: "Gold Validator",
  },
  {
    id: "usr_002",
    email: "sarah.chen@capitalinvest.com",
    firstName: "Sarah",
    lastName: "Chen",
    role: "committee",
    createdAt: "2023-06-20T08:00:00Z",
    organization: "CapitalInvest",
    verified: true,
  },
  {
    id: "usr_003",
    email: "james.wilson@ventures.com",
    firstName: "James",
    lastName: "Wilson",
    role: "asset_manager",
    createdAt: "2023-09-10T14:00:00Z",
    organization: "Vertex Ventures",
    verified: true,
  },
  {
    id: "usr_004",
    email: "emma.taylor@kpmg.com",
    firstName: "Emma",
    lastName: "Taylor",
    role: "auditor",
    createdAt: "2023-11-01T09:00:00Z",
    organization: "KPMG",
    verified: true,
  },
];

export const currentUser = mockUsers[0];
