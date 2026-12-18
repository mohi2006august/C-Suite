export type PaymentStatus =
  | "Pending Payment"
  | "Pending Verification"
  | "Approved"
  | "Rejected"
  | "Resubmission Required";

export type RegistrationStatus = PaymentStatus;

export type TeamStatus = "Incomplete" | "Complete" | "Confirmed";

export interface ParticipantRecord {
  participantId: string;
  registrationId: string;
  fullName: string;
  rollNumber: string;
  branch: string;
  collegeName: string;
  phoneNumber: string;
  email: string;
  teamId: string;
  isTeamLeader: boolean;
  registrationStatus: RegistrationStatus;
  trackingTokenHash: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface TeamRecord {
  teamId: string;
  teamName: string;
  teamCode: string;
  leaderId: string;
  memberIds: string[];
  memberCount: number;
  maximumMembers: 4;
  teamStatus: TeamStatus;
  createdAt: unknown;
}

export interface PaymentRecord {
  paymentId: string;
  participantId: string;
  registrationId: string;
  amount: number;
  transactionReference: string;
  screenshotStoragePath: string;
  paymentStatus: PaymentStatus;
  submittedAt: unknown;
  verifiedBy: string | null;
  verifiedAt: unknown;
  rejectionReason: string | null;
}

export interface AdminRecord {
  uid: string;
  name: string;
  email: string;
  role: "admin" | "superadmin";
  createdAt: unknown;
}

export interface AuditLogRecord {
  adminUid: string;
  action: string;
  recordId: string;
  previousStatus: string;
  newStatus: string;
  reason: string;
  timestamp: unknown;
}

export interface EventConfigRecord {
  eventName: string;
  eventDate: string;
  venue: string;
  registrationFee: number;
  registrationDeadline: string;
  upiId: string;
  upiRecipientName: string;
  upiQrImage: string;
  paymentInstructions: string[];
  registrationEnabled: boolean;
  updatedAt?: unknown;
}
