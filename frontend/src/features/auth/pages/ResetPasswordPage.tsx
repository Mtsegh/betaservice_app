import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { KeyRound, Loader2, Lock } from "lucide-react";
import toast from "react-hot-toast";
import InputField from "@/components/ui/InputField";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { firstError, required, sameAs } from "@/utils/validators";
import AuthPageShell from "../components/AuthPageShell";
import type { ResetPasswordForm } from "../auth.types";
import { useResetPassword } from "../hooks/useAccountActions";
import { mapAuthFieldErrors } from "../utils/authFormErrors";

type ResetPasswordFields = {
  new_password: string;
  confirm_password: string;
};

const resetPasswordValidators: FormValidators<ResetPasswordFields> = {
  new_password: (value) => required(value, "New password is required"),
  confirm_password: (value, values) => firstError(
    required(value, "Confirm your new password"),
    sameAs(value, values.new_password),
  ),
};

export default function ResetPasswordPage() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [completed, setCompleted] = useState(false);
  const form = useFormValidation({
    initialValues: { new_password: "", confirm_password: "" },
    validators: resetPasswordValidators,
  });
  const { mutate, isPending } = useResetPassword();

  const handleSubmit = form.handleSubmit((values) => {
    if (!uid || !token) return;

    const request: ResetPasswordForm = {
      user_id: uid,
      field_type: "email",
      token,
      new_password: values.new_password,
    };
    mutate(request, {
      onSuccess: () => setCompleted(true),
      onError: (error) => {
        const mapped = mapAuthFieldErrors(error, ["new_password"] as const);
        form.setServerErrors(mapped.fieldErrors);
        if (mapped.message) toast.error(mapped.message);
      },
    });
  });

  if (!uid || !token) {
    return (
      <AuthPageShell
        eyebrow="Account recovery"
        title="Reset password"
        description="This reset link is incomplete or invalid. Request a fresh link to continue."
      >
        <Link to="/forgot-password" className="btn btn-secondary btn-lg w-full">
          Request a new link
        </Link>
      </AuthPageShell>
    );
  }

  if (completed) {
    return (
      <AuthPageShell
        eyebrow="Account recovery"
        title="Password updated"
        description="Your new password is ready to use."
      >
        <button type="button" className="btn btn-secondary btn-lg w-full" onClick={() => navigate("/login")}>
          Continue to sign in
        </button>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      eyebrow="Account recovery"
      title="Set a new password"
      description="Choose a new password for your account."
      footer={
        <>
          Back to{" "}
          <Link to="/login" className="link link-primary font-medium">
            sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <InputField
          id="new-password"
          label="New password"
          Icon={Lock}
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          showPasswordToggle
          onTogglePassword={() => setShowPassword((visible) => !visible)}
          placeholder="Enter a new password"
          value={form.values.new_password}
          errorMessage={form.errors.new_password}
          onChange={(event) => form.setValue("new_password", event.target.value)}
          onBlur={() => form.touchField("new_password")}
        />
        <InputField
          id="confirm-password"
          label="Confirm new password"
          Icon={KeyRound}
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          showPasswordToggle
          onTogglePassword={() => setShowConfirmPassword((visible) => !visible)}
          placeholder="Re-enter your new password"
          value={form.values.confirm_password}
          errorMessage={form.errors.confirm_password}
          onChange={(event) => form.setValue("confirm_password", event.target.value)}
          onBlur={() => form.touchField("confirm_password")}
        />
        <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isPending}>
          {isPending ? <><Loader2 className="size-5 animate-spin" />Updating...</> : "Update password"}
        </button>
      </form>
    </AuthPageShell>
  );
}
