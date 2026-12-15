"use client";

import axios from "axios";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Hammer, Share2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginSchema } from "@/schemas/renterAuthSc";
import { loginRenter } from "@/app/(renter)/_actions/authAction";

const RenterLoginForm = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // ERROR STATE 
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setErrors({});

    const formData = new FormData(event.currentTarget);

    // ZOD VALIDATION 
    const result = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!result.success) {
      const fieldErrors: {
        email?: string;
        password?: string;
      } = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (
          typeof field === "string" &&
          !fieldErrors[field as keyof typeof fieldErrors]
        ) {
          fieldErrors[field as keyof typeof fieldErrors] = issue.message;
        }
      });

      setErrors(fieldErrors);
      setLoading(false);
      return;
    }

    // API CALL 
    try {
      const response = await loginRenter(result.data);

      console.log("Login successful:", response);

      // Store token
      localStorage.setItem("access_token", response.access_token);

      // Redirect
      router.push("/renter/dashboard");
    } catch (error) {
      console.error("Renter login error:", error);

      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        if (Array.isArray(message)) {
          setErrors({
            email: message[0] ?? "Login failed.",
          });
        } else {
          setErrors({
            email: message ?? "Invalid email or password.",
          });
        }
      } else {
        setErrors({
          email: "Something went wrong. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* Logo (same markup as the navbar) */}
      <div className="mb-8 text-center">
        <Link
          href="/"
          aria-label="ToolShare home"
          className="group inline-flex items-center gap-3"
        >
          <span
            className="
              relative
              flex size-11
              items-center justify-center
              overflow-hidden
              border-2 border-ink
              bg-ochre
              text-ink
              shadow-[3px_3px_0_#211F1C]
              transition-all
              duration-200
              group-hover:-translate-y-0.5
              group-hover:shadow-[4px_4px_0_#211F1C]
            "
          >
            <Hammer
              className="
                relative z-10
                size-5.5
                -rotate-12
                stroke-[2.5]
                transition-transform
                duration-300
                group-hover:rotate-0
              "
            />

            <span
              className="
                absolute
                bottom-1
                right-1
                flex size-4
                items-center justify-center
                rounded-full
                bg-ink
                text-paper
                transition-transform
                duration-300
                group-hover:scale-110
              "
            >
              <Share2 className="size-2.5 stroke-[2.5]" />
            </span>
          </span>

          <div className="text-left">
            <span className="block font-[family-name:var(--font-display)] text-[19px] font-bold leading-none text-ink">
              ToolShare Platform
            </span>

            <span className="mt-1 block text-[10px] font-medium tracking-[0.14em] text-stone">
              Rent · Share · Save
            </span>
          </div>
        </Link>
      </div>

      {/* Panel */}
      <div className="border-2 border-ink bg-white p-6 sm:p-8">
        {/* Heading */}
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-1.5 border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold text-ink">
            <span className="size-1.5 rounded-full bg-rust" />
            Renter account
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Welcome back
          </h1>

          <p className="mt-2 text-sm leading-6 text-graphite">
            Log in to your ToolShare renter account.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="text"
              autoComplete="email"
              placeholder="you@example.com"
              disabled={loading}
              className={`w-full border bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 ${
                errors.email ? "border-[#B3261E]/60 focus:border-[#B3261E]" : "border-ink/20 hover:border-ink/40 focus:border-ink"
              }`}
            />

            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-[#B3261E]">{errors.email}</p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-semibold text-ink">
                Password
              </label>

              <Link
                href="/renter/forgot-password"
                className="text-xs font-medium text-rust transition-colors hover:text-ink"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                disabled={loading}
                className={`w-full border bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 pr-11 ${
                  errors.password ? "border-[#B3261E]/60 focus:border-[#B3261E]" : "border-ink/20 hover:border-ink/40 focus:border-ink"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                disabled={loading}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-stone transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1.5 text-xs font-medium text-[#B3261E]">{errors.password}</p>
            )}
          </div>

          <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-ink disabled:hover:bg-ink">
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />
                Logging in...
              </>
            ) : (
              <>
                Log in
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <div className="mt-7 border-t border-ink/10 pt-6 text-center">
          <p className="text-sm text-stone">
            Don&apos;t have a renter account?{" "}
            <Link href="/renter/registration" className="font-semibold text-rust transition-colors hover:text-ink">
              Create account
            </Link>
          </p>
        </div>
      </div>

      {/* Back */}
      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-stone transition-colors hover:text-ink"
        >
          ← Choose another login
        </Link>
      </div>
    </div>
  );
};

export default RenterLoginForm;
