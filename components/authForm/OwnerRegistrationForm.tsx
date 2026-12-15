"use client";

import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Hammer, Share2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerSchema } from "@/schemas/ownerAuthSc";
import { registerOwner } from "@/app/(owner)/_actions/ownerAuthAction";
import { toast } from "sonner";

const OwnerRegistrationForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const result = registerSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      phone: formData.get("phone"),
      nidNumber: formData.get("nidNumber"),
      profile_image: formData.get("myfile"),
    });

    // Zod validation
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid input.");
      setLoading(false);
      return;
    }

    try {
      await registerOwner(result.data);

      // Only successful registration hole toast
      toast.success("Registration successful!", {
        description: "Your ToolShare owner account has been created.",
      });

      router.push("/owner");
    } catch (error) {
      setError("Registration failed. Please try again.");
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
            Owner registration
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Create owner account
          </h1>

          <p className="mt-2 text-sm leading-6 text-graphite">
            Create your account and start sharing your tools.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-ink">
                Full name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Your full name"
                disabled={loading}
                className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] hover:border-ink/40 focus:border-ink focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={loading}
                className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] hover:border-ink/40 focus:border-ink focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              />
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
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] hover:border-ink/40 focus:border-ink focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 pr-11"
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
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-ink">
                Phone number
              </label>

              <input
                id="phone"
                name="phone"
                type="text"
                placeholder="Your phone number"
                disabled={loading}
                className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] hover:border-ink/40 focus:border-ink focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="nidNumber" className="mb-2 block text-sm font-semibold text-ink">
                NID number
              </label>

              <input
                id="nidNumber"
                name="nidNumber"
                type="text"
                placeholder="10 digit NID number"
                disabled={loading}
                className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] hover:border-ink/40 focus:border-ink focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="myfile" className="mb-2 block text-sm font-semibold text-ink">
                Profile image
              </label>

              <input
                id="myfile"
                name="myfile"
                required
                type="file"
                accept="image/*"
                disabled={loading}
                className="w-full cursor-pointer border border-ink/20 bg-paper/60 px-4 py-2.5 text-sm text-graphite outline-none transition-colors file:mr-4 file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-paper hover:border-ink/40 hover:file:bg-rust focus:border-ink disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            {error && (
              <p className="border border-[#B3261E]/40 bg-[#B3261E]/5 px-3 py-2.5 text-sm font-medium text-[#B3261E]" role="alert">
                {error}
              </p>
            )}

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
            Already have an owner account?{" "}
            <Link href="/owner" className="font-semibold text-rust transition-colors hover:text-ink">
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

export default OwnerRegistrationForm;
