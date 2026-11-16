export type VerificationStatus =
  | "not_started"
  | "pending"
  | "verified"
  | "needs_review"
  | "rejected";

export interface VerificationStatusResponse {
    status: VerificationStatus;
    outcome: string;
    attempts: number;
    max_attempts: number;
    verified_at: string | null;
    updated_at: string | null;
}

export type VerificationStartResponse =
    | { url: string }
    | { status: "verified"; url: null };

export interface VerificationPageData {
    status: VerificationStatus;
    outcome: string;
    attempts: number;
    maxAttempts: number;
    attemptsRemaining: number;
    verifiedAt: string | null;
    canRetry: boolean;
}
