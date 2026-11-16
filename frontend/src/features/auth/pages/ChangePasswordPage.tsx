import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Loader2, Lock } from "lucide-react";
import toast from "react-hot-toast";
import InputField from "@/components/ui/InputField";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { firstError, required, sameAs } from "@/utils/validators";
import AuthPageShell from "../components/AuthPageShell";
import type { ChangePasswordForm } from "../auth.types";
import { useChangePassword } from "../hooks/useAccountActions";
import { mapAuthFieldErrors } from "../utils/authFormErrors";

type ChangePasswordFields = ChangePasswordForm & { confirm_password: string };

const changePasswordValidators: FormValidators<ChangePasswordFields> = {
  old_password: (value) => required(value, "Current password is required"),
  new_password: (value) => required(value, "New password is required"),
  confirm_password: (value, values) => firstError(
    required(value, "Confirm your new password"),
    sameAs(value, values.new_password),
  ),
};

export default function ChangePasswordPage() {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updated, setUpdated] = useState(false);
  const form = useFormValidation({
    initialValues: { old_password: "", new_password: "", confirm_password: "" },
    validators: changePasswordValidators,
  });
  const { mutate, isPending } = useChangePassword();

  const handleSubmit = form.handleSubmit((values) => {
    const request: ChangePasswordForm = {
      old_password: values.old_password,
      new_password: values.new_password,
    };

    mutate(request, {
      onSuccess: () => {
        form.reset();
        setUpdated(true);
      },
      onError: (error) => {
        const mapped = mapAuthFieldErrors(error, ["old_password", "new_password"] as const);
        form.setServerErrors(mapped.fieldErrors);
        if (mapped.message) toast.error(mapped.message);
      },
    });
  });

  return (
    <AuthPageShell
      eyebrow="Security"
      title="Change password"
      description="Update the password for your account. You will stay signed in on this device."
      footer={
        <>
          Looking for something else?{" "}
          <Link to="/dashboard" className="link link-primary font-medium">
            Back to your dashboard
          </Link>
        </>
      }
    >
      {updated && (
        <p className="mb-5 border-l-2 border-primary bg-base-200 px-4 py-3 text-sm font-medium" role="status">
          Your password has been changed.
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <InputField
          id="old-password"
          label="Current password"
          Icon={Lock}
          type={showOldPassword ? "text" : "password"}
          autoComplete="current-password"
          showPasswordToggle
          onTogglePassword={() => setShowOldPassword((visible) => !visible)}
          placeholder="Enter your current password"
          value={form.values.old_password}
          errorMessage={form.errors.old_password}
          onChange={(event) => {
            form.setValue("old_password", event.target.value);
            setUpdated(false);
          }}
          onBlur={() => form.touchField("old_password")}
        />
        <InputField
          id="new-password"
          label="New password"
          Icon={KeyRound}
          type={showNewPassword ? "text" : "password"}
          autoComplete="new-password"
          showPasswordToggle
          onTogglePassword={() => setShowNewPassword((visible) => !visible)}
          placeholder="Enter a new password"
          value={form.values.new_password}
          errorMessage={form.errors.new_password}
          onChange={(event) => {
            form.setValue("new_password", event.target.value);
            setUpdated(false);
          }}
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
          onChange={(event) => {
            form.setValue("confirm_password", event.target.value);
            setUpdated(false);
          }}
          onBlur={() => form.touchField("confirm_password")}
        />
        <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isPending}>
          {isPending ? <><Loader2 className="size-5 animate-spin" />Updating...</> : "Change password"}
        </button>
      </form>
    </AuthPageShell>
  );
}
