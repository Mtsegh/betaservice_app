import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CircleCheck, Loader2, Mail } from "lucide-react";
import toast from "react-hot-toast";
import InputField from "@/components/ui/InputField";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { email as validateEmail, firstError, required } from "@/utils/validators";
import AuthPageShell from "../components/AuthPageShell";
import type { ResendVerificationForm } from "../auth.types";
import { useResendVerification } from "../hooks/useAccountActions";
import { mapAuthFieldErrors } from "../utils/authFormErrors";

const resendValidators: FormValidators<ResendVerificationForm> = {
  email: (value) => firstError(required(value, "Email is required"), validateEmail(value)),
};

type VerifyEmailSentState = { email?: string } | null | undefined;

/**
 * Landing page after signup. The account is created but inactive until the
 * emailed link is opened, so the only useful actions here are "check your
 * inbox", "send a new link" and "sign in".
 */
export default function VerifyEmailSentPage() {
  const location = useLocation();
  const sentTo = (location.state as VerifyEmailSentState)?.email?.trim();
  const [result, setResult] = useState<string>();
  const form = useFormValidation({
    initialValues: { email: sentTo ?? "" },
    validators: resendValidators,
  });
  const { mutate, isPending } = useResendVerification();

  const handleSubmit = form.handleSubmit((values) => {
    setResult(undefined);
    mutate(
      { email: values.email.trim() },
      {
        onSuccess: (response) => {
          const message =
            response.data?.detail ??
            "If that account still needs verification, we have sent a new link.";
          setResult(message);
          toast.success("Verification email sent.");
        },
        onError: (error) => {
          const mapped = mapAuthFieldErrors(error, ["email"] as const);
          form.setServerErrors(mapped.fieldErrors);
          if (mapped.message) toast.error(mapped.message);
        },
      },
    );
  });

  return (
    <AuthPageShell
      eyebrow="Email verification"
      title="Check your email"
      description="Your account is ready. Open the verification link we sent you to activate it, then sign in."
      footer={
        <>
          Already verified?{" "}
          <Link to="/login" className="link link-primary font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-6">
        <div
          className="flex items-start gap-3 border-l-2 border-primary bg-base-200 px-4 py-4"
          role="status"
        >
          <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-6">
            {sentTo ? (
              <>
                We sent a verification link to{" "}
                <span className="font-semibold break-all">{sentTo}</span>. The link expires after one
                hour.
              </>
            ) : (
              <>We sent a verification link to the email address you signed up with. The link expires after one hour.</>
            )}
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-sm leading-6 text-base-content/70">
            Did not get it, or has the link expired? Enter your email address and we will send a new
            one.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <InputField
              id="resend-email"
              label="Email"
              Icon={Mail}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.values.email}
              errorMessage={form.errors.email}
              onChange={(event) => {
                form.setValue("email", event.target.value);
                setResult(undefined);
              }}
              onBlur={() => form.touchField("email")}
            />

            <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                "Send a new link"
              )}
            </button>
          </form>

          {result && (
            <div
              className="flex items-start gap-3 border-l-2 border-primary bg-base-200 px-4 py-4"
              role="status"
            >
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-sm leading-6">{result}</p>
            </div>
          )}
        </div>
      </div>
    </AuthPageShell>
  );
}
