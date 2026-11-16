import { useState } from "react";
import { Link } from "react-router-dom";
import { ContactRound, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import InputField from "@/components/ui/InputField";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { required } from "@/utils/validators";
import AuthPageShell from "../components/AuthPageShell";
import type { ForgotPasswordForm } from "../auth.types";
import { useForgotPassword } from "../hooks/useAccountActions";
import { mapAuthFieldErrors } from "../utils/authFormErrors";

const forgotPasswordValidators: FormValidators<ForgotPasswordForm> = {
  identifier: (value) => required(value, "Enter the email address or phone number on your account."),
};

export default function ForgotPasswordPage() {
  const [requestResult, setRequestResult] = useState<string>();
  const form = useFormValidation({
    initialValues: { identifier: "" },
    validators: forgotPasswordValidators,
  });
  const { mutate, isPending } = useForgotPassword();

  const handleSubmit = form.handleSubmit((values) => {
    setRequestResult(undefined);
    mutate({ identifier: values.identifier.trim() }, {
      onSuccess: (response) => {
        const responseData = response.data as { detail?: string };
        setRequestResult(
          String(responseData?.detail ?? "If that account exists, a reset link is on its way."),
        );
      },
      onError: (error) => {
        const mapped = mapAuthFieldErrors(error, ["identifier"] as const);
        form.setServerErrors(mapped.fieldErrors);
        if (mapped.message) toast.error(mapped.message);
      },
    });
  });

  return (
    <AuthPageShell
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter the email address or phone number linked to your account and we will send you a reset link."
      footer={
        <>
          Remembered it?{" "}
          <Link to="/login" className="link link-primary font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <InputField
          id="identifier"
          label="Email or phone number"
          Icon={ContactRound}
          type="text"
          autoComplete="username"
          placeholder="you@example.com"
          value={form.values.identifier}
          errorMessage={form.errors.identifier}
          onChange={(event) => {
            form.setValue("identifier", event.target.value);
            setRequestResult(undefined);
          }}
          onBlur={() => form.touchField("identifier")}
        />

        <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              Sending...
            </>
          ) : (
            "Send reset link"
          )}
        </button>
      </form>

      {requestResult && (
        <div className="mt-6 border-l-2 border-primary bg-base-200 px-4 py-4" role="status">
          <p className="text-sm font-medium">{requestResult}</p>
        </div>
      )}
    </AuthPageShell>
  );
}
