"use client";

import axios from "axios";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Hammer, Share2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { registerSchema } from "@/schemas/renterAuthSc";
import { registerRenter } from "@/app/(renter)/_actions/authAction";

const RenterRegistrationForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    phone?: string;
    nidNumber?: string;
    profileImage?: string;
  }>({});

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setErrors({});

    const formData = new FormData(event.currentTarget);

    const profileImage = formData.get("profileImage");

    const result = registerSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
      phone: formData.get("phone"),
      nidNumber: formData.get("nidNumber"),
      profileImage:
        profileImage instanceof File && profileImage.size > 0
          ? profileImage
          : undefined,
    });

    // ZOD VALIDATION
    if (!result.success) {
      const fieldErrors: {
        fullName?: string;
        email?: string;
        password?: string;
        phone?: string;
        nidNumber?: string;
        profileImage?: string;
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
      const response = await registerRenter(result.data);

      console.log("Registration successful:", response);

      // SUCCESS TOAST 
      toast.success("Registration successful!", {
        description: "Your ToolShare renter account has been created.",
      });

      // GO TO LOGIN PAGE 
      router.push("/renter");
    } catch (error) {
      console.error("Registration error:", error);

      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        if (Array.isArray(message)) {
          setErrors({
            email: message[0] ?? "Registration failed.",
          });
        } else {
          setErrors({
            email: message ?? "Unable to create your account.",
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
    <div className="w-full max-w-lg">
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
            Renter registration
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Create your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-graphite">
            Join ToolShare and start borrowing tools from your community.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5">
            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-ink">
                Full name
              </label>

              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Mahib Alam Khan"
                disabled={loading}
                className={`w-full border bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.fullName ? "border-[#B3261E]/60 focus:border-[#B3261E]" : "border-ink/20 hover:border-ink/40 focus:border-ink"
                }`}
              />

              {errors.fullName && (
                <p className="mt-1.5 text-xs font-medium text-[#B3261E]">{errors.fullName}</p>
              )}
            </div>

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
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-ink">
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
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

            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-ink">
                Phone number
              </label>

              <input
                id="phone"
                name="phone"
                type="text"
                autoComplete="tel"
                placeholder="017XXXXXXXX"
                disabled={loading}
                className={`w-full border bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.phone ? "border-[#B3261E]/60 focus:border-[#B3261E]" : "border-ink/20 hover:border-ink/40 focus:border-ink"
                }`}
              />

              {errors.phone && (
                <p className="mt-1.5 text-xs font-medium text-[#B3261E]">{errors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="nidNumber" className="mb-2 block text-sm font-semibold text-ink">
                NID number
              </label>

              <input
                id="nidNumber"
                name="nidNumber"
                type="text"
                placeholder="Enter your NID number"
                disabled={loading}
                className={`w-full border bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.nidNumber ? "border-[#B3261E]/60 focus:border-[#B3261E]" : "border-ink/20 hover:border-ink/40 focus:border-ink"
                }`}
              />

              {errors.nidNumber && (
                <p className="mt-1.5 text-xs font-medium text-[#B3261E]">{errors.nidNumber}</p>
              )}
            </div>

            <div>
              <label htmlFor="profileImage" className="mb-2 block text-sm font-semibold text-ink">
                Profile image
              </label>

              <input
                id="profileImage"
                name="profileImage"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                disabled={loading}
                className="w-full cursor-pointer border border-ink/20 bg-paper/60 px-4 py-2.5 text-sm text-graphite outline-none transition-colors file:mr-4 file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-paper hover:border-ink/40 hover:file:bg-rust focus:border-ink disabled:cursor-not-allowed disabled:opacity-50"
              />

              <p className="mt-2 text-xs text-stone">
                JPG, JPEG, PNG or WEBP. Maximum 2MB.
              </p>

              {errors.profileImage && (
                <p className="mt-1.5 text-xs font-medium text-[#B3261E]">{errors.profileImage}</p>
              )}
            </div>

            <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-ink disabled:hover:bg-ink">
              {loading ? "Creating account..." : "Create account"}

              {!loading && (
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              )}
            </button>
          </div>
        </form>

        <div className="mt-7 border-t border-ink/10 pt-6 text-center">
          <p className="text-sm text-stone">
            Already have a renter account?{" "}
            <Link href="/renter" className="font-semibold text-rust transition-colors hover:text-ink">
              Log in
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

export default RenterRegistrationForm;
