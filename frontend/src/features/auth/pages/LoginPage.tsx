import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import InputField from "@/components/ui/InputField";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { email as validateEmail, firstError, required } from "@/utils/validators";
import AuthPageShell from "../components/AuthPageShell";
import type { LoginForm } from "../auth.types";
import { useLogin } from "../hooks/useLogin";
import { fromPath } from "../utils/redirect";
import { mapAuthFieldErrors } from "../utils/authFormErrors";

const loginValidators: FormValidators<LoginForm> = {
  email: (value) => firstError(required(value, "Email is required"), validateEmail(value)),
  password: (value) => required(value, "Password is required"),
};

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const form = useFormValidation({
    initialValues: { email: "", password: "" },
    validators: loginValidators,
  });
  const { mutate, isPending } = useLogin();

  const handleSubmit = form.handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        toast.success("Signed in successfully!");
        navigate(fromPath(location.state) ?? "/dashboard", { replace: true });
      },
      onError: (error) => {
        const mapped = mapAuthFieldErrors(error, ["email", "password"] as const);
        form.setServerErrors(mapped.fieldErrors);
        if (mapped.message) toast.error(mapped.message);
      },
    });
  });

  return (
    <AuthPageShell
      eyebrow="Sign in"
      title="Welcome back"
      description="Sign in to manage your profile, reviews and enquiries."
      footer={
        <div className="space-y-2">
          <p>
            New to Betaservice?{" "}
            <Link to="/signup" className="link link-primary font-medium">
              Create an account
            </Link>
          </p>
          <p>
            Need to verify your email?{" "}
            <Link to="/verify-email/sent" className="link link-primary font-medium">
              Send a new link
            </Link>
          </p>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <InputField
          id="email"
          label="Email"
          Icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.values.email}
          errorMessage={form.errors.email}
          onChange={(event) => form.setValue("email", event.target.value)}
          onBlur={() => form.touchField("email")}
        />
        <InputField
          id="password"
          label="Password"
          Icon={Lock}
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          showPasswordToggle
          onTogglePassword={() => setShowPassword((visible) => !visible)}
          placeholder="Enter your password"
          value={form.values.password}
          errorMessage={form.errors.password}
          onChange={(event) => form.setValue("password", event.target.value)}
          onBlur={() => form.touchField("password")}
        />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-semibold text-primary-text hover:underline hover:underline-offset-4">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
    </AuthPageShell>
  );
};

export default LoginPage;
