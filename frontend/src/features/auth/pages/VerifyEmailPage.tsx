import { CircleCheck, CircleX, Loader2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import AuthPageShell from "../components/AuthPageShell";
import { useVerifyEmail } from "../hooks/useAccountActions";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get("uid") ?? undefined;
  const token = searchParams.get("token") ?? undefined;
  const verification = useVerifyEmail(uid, token);
  const errorMessage = (verification.error as { message?: string } | null)?.message;

  return (
    <AuthPageShell
      eyebrow="Email verification"
      title="Confirm your email"
      description="Verifying your address keeps your account recoverable and lets providers know who they are talking to."
    >
      {!uid || !token ? (
        <div className="space-y-6">
          <div className="flex items-start gap-3 border-l-2 border-error bg-base-200 px-4 py-4" role="alert">
            <CircleX className="mt-0.5 size-5 shrink-0 text-error" aria-hidden="true" />
            <p className="text-sm leading-6">
              This verification link is incomplete. Open the full link from your email and try again.
            </p>
          </div>
          <Link to="/verify-email/sent" className="btn btn-secondary btn-lg w-full">
            Send a new link
          </Link>
          <Link to="/login" className="btn btn-ghost w-full">
            Go to sign in
          </Link>
        </div>
      ) : verification.isPending ? (
        <div className="flex items-center gap-3 text-base-content/70" role="status">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          <p>Verifying your email...</p>
        </div>
      ) : verification.isSuccess ? (
        <div className="space-y-6" role="status">
          <div className="flex items-start gap-3 border-l-2 border-primary bg-base-200 px-4 py-4">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-sm leading-6">
              {verification.data.data?.detail ?? "Your email has been verified."}
            </p>
          </div>
          <Link to="/login" className="btn btn-secondary btn-lg w-full">
            Continue to sign in
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-start gap-3 border-l-2 border-error bg-base-200 px-4 py-4" role="alert">
            <CircleX className="mt-0.5 size-5 shrink-0 text-error" aria-hidden="true" />
            <p className="text-sm leading-6">
              {errorMessage || "This verification link is invalid or has expired."}
            </p>
          </div>
          <Link to="/verify-email/sent" className="btn btn-secondary btn-lg w-full">
            Send a new link
          </Link>
          <Link to="/login" className="btn btn-ghost w-full">
            Go to sign in
          </Link>
        </div>
      )}
    </AuthPageShell>
  );
}
