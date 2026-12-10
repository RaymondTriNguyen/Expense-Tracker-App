"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertBanner, fieldInputClass } from "@/components/AlertBanner";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

type FieldErrors = {
  email?: string;
  password?: string;
};

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setFieldErrors({});
    setServerError("");
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    setNotice("");

    const nextErrors: FieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    const supabase = createClient();

    if (mode === "signin") {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        setServerError(signInError.message);
        setPending(false);
        return;
      }

      router.replace("/");
      router.refresh();
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signUpError) {
      setServerError(signUpError.message);
      setPending(false);
      return;
    }

    if (data.session) {
      router.replace("/");
      router.refresh();
      return;
    }

    setNotice(
      "Account created! Check your email to confirm your address before signing in.",
    );
    setPending(false);
  }

  const isSignIn = mode === "signin";
  const bannerMessages = [
    ...(fieldErrors.email ? [fieldErrors.email] : []),
    ...(fieldErrors.password ? [fieldErrors.password] : []),
    ...(serverError ? [serverError] : []),
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-zinc-800">
          {isSignIn ? "Sign in" : "Create account"}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {isSignIn
            ? "Sign in to access your wallet and expenses."
            : "Create an account to save your data across devices."}
        </p>
      </div>

      <div className="flex rounded-xl bg-zinc-100 p-1">
        <button
          type="button"
          onClick={() => switchMode("signin")}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${
            isSignIn ? "bg-white text-zinc-800 shadow-sm" : "text-zinc-600"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${
            !isSignIn ? "bg-white text-zinc-800 shadow-sm" : "text-zinc-600"
          }`}
        >
          Create account
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner
          title={
            serverError && !fieldErrors.email && !fieldErrors.password
              ? isSignIn
                ? "Sign-in failed"
                : "Could not create account"
              : undefined
          }
          messages={bannerMessages}
        />

        {notice ? (
          <AlertBanner
            tone="success"
            title="Check your email"
            messages={[notice]}
          />
        ) : null}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-zinc-600">
            Email
          </span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
              if (serverError) setServerError("");
            }}
            placeholder="you@example.com"
            disabled={pending}
            aria-invalid={Boolean(fieldErrors.email)}
            className={fieldInputClass(Boolean(fieldErrors.email))}
          />
          {fieldErrors.email ? (
            <span className="mt-1 block text-xs font-medium text-rose-700">
              {fieldErrors.email}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-zinc-600">
            Password
          </span>
          <input
            type="password"
            autoComplete={isSignIn ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
              if (serverError) setServerError("");
            }}
            placeholder="At least 6 characters"
            disabled={pending}
            aria-invalid={Boolean(fieldErrors.password)}
            className={fieldInputClass(Boolean(fieldErrors.password))}
          />
          {fieldErrors.password ? (
            <span className="mt-1 block text-xs font-medium text-rose-700">
              {fieldErrors.password}
            </span>
          ) : null}
        </label>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
        >
          {pending
            ? isSignIn
              ? "Signing in..."
              : "Creating account..."
            : isSignIn
              ? "Sign in"
              : "Create account"}
        </button>
      </form>
    </div>
  );
}
