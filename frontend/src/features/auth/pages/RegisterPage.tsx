import { useState } from 'react';
import InputField from '@/components/ui/InputField'
import { Loader2, Lock, Mail, User } from 'lucide-react'
import toast from "react-hot-toast";
import { Link, useNavigate } from 'react-router-dom';
import { useFormValidation, type FormValidators } from '@/hooks/useFormValidation';
import { email as validateEmail, firstError, minLength, required, sameAs } from '@/utils/validators';
import AuthPageShell from '../components/AuthPageShell';
import { type RegisterForm } from '../auth.types';
import { useRegister } from '../hooks/useRegister';
import { mapAuthFieldErrors } from '../utils/authFormErrors';


const registerValidators: FormValidators<RegisterForm> = {
  first_name: (value) => required(value, "First name is required"),
  last_name: (value) => required(value, "Last name is required"),
  email: (value) => firstError(required(value, "Email is required"), validateEmail(value)),
  password1: (value) => firstError(
    required(value, "Password is required"),
    minLength(value, 6, "Password must be at least 6 characters"),
  ),
  password2: (value, values) => firstError(
    required(value, "Confirm your password"),
    sameAs(value, values.password1),
  ),
};


const RegisterPage = () => {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [consent, setConsent] = useState(false);
  const form = useFormValidation({
    initialValues: {
      first_name: "",
      last_name: "",
      email: "",
      password1: "",
      password2: "",
    },
    validators: registerValidators,
  });

  const { mutate, isPending } = useRegister();

  const handleSubmit = form.handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        navigate("/verify-email/sent", {
          replace: true,
          state: { email: values.email.trim() },
        });
      },
      onError: (error) => {
        const mapped = mapAuthFieldErrors(
          error,
          ["first_name", "last_name", "email", "password1", "password2"] as const,
        );
        form.setServerErrors(mapped.fieldErrors);
        if (mapped.message) toast.error(mapped.message);
      },
    });
  });

  return (
    <AuthPageShell
      eyebrow="Get started"
      title="Create your account"
      description="One account to find local help, or to offer the work you do."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="link link-primary font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InputField
              id="firstname"
              label={"First name"}
              Icon={User}
              type={"text"}
              autoComplete="given-name"
              placeholder={"Chidi"}
              value={form.values.first_name}
              errorMessage={form.errors.first_name}
              onChange={(e) => form.setValue("first_name", e.target.value)}
              onBlur={() => form.touchField("first_name")}
          />
          <InputField
              id="lastname"
              label={"Last name"}
              Icon={User}
              type={"text"}
              autoComplete="family-name"
              placeholder={"Okafor"}
              value={form.values.last_name}
              errorMessage={form.errors.last_name}
              onChange={(e) => form.setValue("last_name", e.target.value)}
              onBlur={() => form.touchField("last_name")}
          />
        </div>
        <InputField
            id="email"
            label={"Email"}
            Icon={Mail}
            type={"email"}
            autoComplete="email"
            placeholder={"you@example.com"}
            value={form.values.email}
            errorMessage={form.errors.email}
            onChange={(e) => form.setValue("email", e.target.value)}
            onBlur={() => form.touchField("email")}
        />
        <InputField
            id="password1"
            label={"Password"}
            Icon={Lock}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            showPasswordToggle
            onTogglePassword={() => setShowPassword(!showPassword)}
            placeholder={"At least 6 characters"}
            value={form.values.password1}
            errorMessage={form.errors.password1}
            onChange={(e) => form.setValue("password1", e.target.value)}
            onBlur={() => form.touchField("password1")}
        />
        <InputField
            id="password2"
            label={"Confirm password"}
            Icon={Lock}
            type={showPassword2 ? "text" : "password"}
            autoComplete="new-password"
            showPasswordToggle
            onTogglePassword={() => setShowPassword2(!showPassword2)}
            placeholder={"Re-enter your password"}
            value={form.values.password2}
            errorMessage={form.errors.password2}
            onChange={(e) => form.setValue("password2", e.target.value)}
            onBlur={() => form.touchField("password2")}
        />

        <label className="flex items-start gap-3 text-sm text-base-content/70">
          <input
              type="checkbox"
              required
              className="checkbox checkbox-sm mt-0.5"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
          />
          <span className="select-none leading-6">
            I agree to the{" "}
            <Link to="/terms-of-service" className="link link-primary">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy-policy" className="link link-primary">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isPending || !consent}>
          {isPending ? (
              <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              Creating account...
              </>
          ) : (
              "Create account"
          )}
        </button>
      </form>
    </AuthPageShell>
  )
}

export default RegisterPage
