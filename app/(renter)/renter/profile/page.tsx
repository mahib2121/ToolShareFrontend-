"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import {
  Loader2,
  Save,
  User,
  Mail,
  Phone,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  CalendarDays,
  Lock,
  Eye,
  EyeOff,
  Camera,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

import RenterProtected from "../../../../components/authForm/RenterProtected";
import RenterSidebar from "../../../../components/dashboard/renter/RenterSidebar";
import RenterHeader from "../../../../components/dashboard/renter/RenterHeader";
import api from "../../../../lib/axios";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../../components/ui/alert-dialog";
import { imageUrl } from "@/lib/utils";


// RENTER
interface Renter {
  renterId: number;
  fullName: string;
  email: string;
  phone?: string;
  profileImage?: string;
  nidNumber: string;
  role: number;
  createdAt: string;
  updatedAt: string;
}


// JWT
interface RenterToken {
  sub: number;
  email: string;
  role: number;
  iat: number;
  exp: number;
}


// PROFILE FORM
interface ProfileForm {
  fullName: string;
  email: string;
  phone: string;
  nidNumber: string;
  password: string;
}


// COMPONENT
export default function RenterProfilePage() {
  const [renter, setRenter] = useState<Renter | null>(null);

  const [form, setForm] = useState<ProfileForm>({
    fullName: "",
    email: "",
    phone: "",
    nidNumber: "",
    password: "",
  });


  // IMAGE STATES
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [imageLoadError, setImageLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  // API URL
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000";


  // FETCH RENTER PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("access_token");

        if (!token) {
          toast.error("Please login first");
          return;
        }

        const decoded = jwtDecode<RenterToken>(token);
        const renterId = decoded.sub;

        if (!renterId) {
          toast.error("Renter information not found");
          return;
        }

        const response = await api.get<Renter>(`/renter/${renterId}`);

        const data = response.data;

        setRenter(data);

        setForm({
          fullName: data.fullName ?? "",
          email: data.email ?? "",
          phone: data.phone ?? "",
          nidNumber: data.nidNumber ?? "",
          password: "",
        });


        // EXISTING PROFILE IMAGE
        if (data.profileImage) {
          setImageLoadError(false);

          setImagePreview(
            `${imageUrl(data.profileImage)}?t=${Date.now()}`,
          );
        } else {
          setImagePreview(null);
          setImageLoadError(false);
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_URL]);

 
  // CLEANUP IMAGE PREVIEW
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);


  // INPUT CHANGE
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // IMAGE CHANGE
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    // FILE TYPE VALIDATION
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, JPEG, PNG and WEBP images are allowed");

      event.target.value = "";
      return;
    }


    // FILE SIZE VALIDATION
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");

      event.target.value = "";
      return;
    }


    // SET IMAGE FILE
    setImageFile(file);
    setImageLoadError(false);

   
    // CREATE PREVIEW
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };


  // SUBMIT
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!renter?.renterId) {
      toast.error("Renter information not found");
      return;
    }


    // PASSWORD VALIDATION
    if (form.password && form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }


    // NID VALIDATION
    if (!/^\d{10}$/.test(form.nidNumber)) {
      toast.error("NID number must be exactly 10 digits");
      return;
    }

    setShowConfirm(true);
  };

  
  // CONFIRM UPDATE
  const handleConfirmUpdate = async () => {
    try {
      setSaving(true);

      const token = localStorage.getItem("access_token");

      if (!token) {
        toast.error("Authentication required");
        setShowConfirm(false);
        return;
      }

      const decoded = jwtDecode<RenterToken>(token);
      const renterId = decoded.sub;

      // FORM DATA
      const formData = new FormData();

      formData.append("fullName", form.fullName);
      formData.append("email", form.email);
      formData.append("nidNumber", form.nidNumber);

      if (form.phone) {
        formData.append("phone", form.phone);
      }

      if (form.password) {
        formData.append("password", form.password);
      }


      // PROFILE IMAGE
      if (imageFile) {
        formData.append("profileImage", imageFile);
      }


      // PATCH REQUEST
      const response = await api.patch<Renter>(
        `/renter/${renterId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );


      // UPDATED RENTER
      setRenter(response.data);
      setForm({
        fullName: response.data.fullName ?? "",
        email: response.data.email ?? "",
        phone: response.data.phone ?? "",
        nidNumber: response.data.nidNumber ?? "",
        password: "",
      });


      // UPDATE IMAGE PREVIEW
      if (response.data.profileImage) {
        setImageLoadError(false);

        setImagePreview(
          `${imageUrl(response.data.profileImage)}?t=${Date.now()}`,
        );
      } else {
        setImagePreview(null);
        setImageLoadError(false);
      }

      setImageFile(null);
      setShowConfirm(false);


      // SUCCESS MESSAGE
      toast.success(
        form.password
          ? "Profile, image and password updated successfully"
          : imageFile
            ? "Profile and image updated successfully"
            : "Profile updated successfully",
      );
    } catch (error: any) {
      console.error("Failed to update profile:", error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };


  // RETURN
  return (
    <RenterProtected>
      <div className="min-h-screen bg-paper text-ink">
        {/* SIDEBAR */}

        <RenterSidebar />

        {/* MAIN AREA */}

        <div className="pt-[72px] lg:ml-[280px] lg:pt-0">
          {/* HEADER */}

          <RenterHeader renter={renter} />

          {/* PAGE CONTENT */}

          <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
            <div className="mx-auto max-w-[1280px]">
              {/* PROFILE HERO */}

              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
                  <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                    Your profile
                  </h1>

                  <p className="mt-2 max-w-xl text-sm leading-7 text-graphite">
                    Manage your personal information and account details from
                    one place.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 border border-sage/40 bg-sage/10 px-2.5 py-1 text-xs font-semibold text-sage">
                      <span className="size-1.5 rounded-full bg-sage" />
                      Account active
                    </span>

                    <span className="inline-flex items-center gap-1.5 border border-ink/15 px-2.5 py-1 text-xs font-semibold text-ink">
                      <span className="size-1.5 rounded-full bg-ink/40" />
                      Profile settings
                    </span>

                    <span className="inline-flex items-center gap-1.5 border border-ink/15 px-2.5 py-1 text-xs font-semibold text-ink">
                      <span className="size-1.5 rounded-full bg-ochre" />
                      Renter account
                    </span>
                  </div>
                </div>
              </section>

              {/* LOADING */}

              {loading ? (
                <div className="flex min-h-[320px] items-center justify-center border border-ink/15 bg-white">
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex size-12 items-center justify-center border border-ink/15 bg-paper">
                      <Loader2 className="size-6 animate-spin text-ink" />
                    </div>

                    <p className="text-sm font-medium text-stone">
                      Loading profile...
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid items-start gap-5 lg:grid-cols-[290px_1fr]">
                  {/* LEFT PROFILE CARD */}

                  <section className="border border-ink/15 bg-white p-5">
                    <div className="flex flex-col items-center text-center">
                      {/* PROFILE IMAGE */}

                      <div className="relative size-28 shrink-0">
                        {/* FIXED 112x112 CONTAINER */}

                        {imagePreview && !imageLoadError ? (
                          <img
                            src={imagePreview}
                            alt={renter?.fullName || "Renter"}
                            className="block size-28 border-2 border-ink object-cover"
                            onError={() => {
                              setImageLoadError(true);
                            }}
                          />
                        ) : (

                          // FALLBACK
                          <div className="flex size-28 items-center justify-center border-2 border-ink bg-ochre/30 font-[family-name:var(--font-display)] text-4xl font-bold text-ink">
                            {renter?.fullName
                              ? renter.fullName.charAt(0).toUpperCase()
                              : "R"}
                          </div>
                        )}

                        {/* VERIFIED ICON */}

                        <div className="absolute -bottom-2 -right-2 z-10 flex size-9 items-center justify-center border-2 border-ink bg-white">
                          <CheckCircle2 className="size-4 text-sage" />
                        </div>
                      </div>

                      {/* IMAGE UPLOAD BUTTON */}

                      <label
                        htmlFor="profileImage"
                        className="mt-5 inline-flex cursor-pointer items-center gap-2 border-2 border-ink/25 bg-transparent px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink"
                      >
                        <Camera className="size-3.5" />

                        {imageFile ? "Change image" : "Upload image"}
                      </label>

                      <input
                        id="profileImage"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />

                      <p className="mt-2 text-xs text-stone">
                        JPG, JPEG, PNG or WEBP • Max 2MB
                      </p>

                      {/* SELECTED IMAGE NAME */}

                      {imageFile && (
                        <div className="mt-2 flex max-w-full items-center gap-1.5 text-xs font-medium text-graphite">
                          <ImageIcon className="size-3 shrink-0" />

                          <span className="max-w-[190px] truncate">
                            {imageFile.name}
                          </span>
                        </div>
                      )}

                      {/* NAME */}

                      <h2 className="mt-5 font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                        {renter?.fullName || "Renter"}
                      </h2>

                      <p className="mt-1 max-w-full break-all text-xs text-stone">
                        {renter?.email}
                      </p>
                    </div>

                    {/* PROFILE INFO */}

                    <div className="mt-6 space-y-2">
                      {/* RENTER ID */}

                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white">
                          <ShieldCheck className="size-4 text-ink" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Renter ID</p>

                          <p className="mt-0.5 text-sm font-semibold text-ink">
                            #{renter?.renterId}
                          </p>
                        </div>
                      </div>

                      {/* PHONE */}

                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white">
                          <Phone className="size-4 text-ink" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Phone</p>

                          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                            {renter?.phone || "Not added"}
                          </p>
                        </div>
                      </div>

                      {/* ROLE */}

                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white">
                          <User className="size-4 text-ink" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Account role</p>

                          <p className="mt-0.5 text-sm font-semibold text-ink">
                            Renter
                          </p>
                        </div>
                      </div>

                      {/* MEMBER SINCE */}

                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white">
                          <CalendarDays className="size-4 text-ink" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Member since</p>

                          <p className="mt-0.5 text-sm font-semibold text-ink">
                            {renter?.createdAt
                              ? new Date(renter.createdAt).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* RIGHT FORM */}
                  <section className="border-2 border-ink bg-white p-5 sm:p-6">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper">
                        <User className="size-5 text-ink" />
                      </div>

                      <div>
                        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                          Personal information
                        </h2>

                        <p className="mt-0.5 text-xs text-stone">
                          Update your account information.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* NAME + EMAIL */}

                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* FULL NAME */}

                        <div>
                          <label
                            htmlFor="fullName"
                            className="mb-2 block text-sm font-semibold text-ink"
                          >
                            Full name
                          </label>

                          <div className="relative">
                            <User className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                            <input
                              id="fullName"
                              name="fullName"
                              type="text"
                              value={form.fullName}
                              onChange={handleChange}
                              required
                              maxLength={150}
                              placeholder="Enter your full name"
                              className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                            />
                          </div>
                        </div>

                        {/* EMAIL */}

                        <div>
                          <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-semibold text-ink"
                          >
                            Email
                          </label>

                          <div className="relative">
                            <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                            <input
                              id="email"
                              name="email"
                              type="email"
                              value={form.email}
                              onChange={handleChange}
                              required
                              maxLength={255}
                              placeholder="Enter your email"
                              className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                            />
                          </div>
                        </div>
                      </div>

                      {/* PHONE + NID */}

                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* PHONE */}

                        <div>
                          <label
                            htmlFor="phone"
                            className="mb-2 block text-sm font-semibold text-ink"
                          >
                            Phone number
                          </label>

                          <div className="relative">
                            <Phone className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                            <input
                              id="phone"
                              name="phone"
                              type="tel"
                              value={form.phone}
                              onChange={handleChange}
                              placeholder="+8801XXXXXXXXX"
                              className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                            />
                          </div>
                        </div>

                        {/* NID */}

                        <div>
                          <label
                            htmlFor="nidNumber"
                            className="mb-2 block text-sm font-semibold text-ink"
                          >
                            NID number
                          </label>

                          <div className="relative">
                            <CreditCard className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                            <input
                              id="nidNumber"
                              name="nidNumber"
                              type="text"
                              value={form.nidNumber}
                              onChange={handleChange}
                              required
                              inputMode="numeric"
                              maxLength={10}
                              placeholder="Enter your NID number"
                              className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                            />
                          </div>
                        </div>
                      </div>

                      {/* PASSWORD */}

                      <div>
                        <label
                          htmlFor="password"
                          className="mb-2 block text-sm font-semibold text-ink"
                        >
                          New password
                        </label>

                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                          <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={form.password}
                            onChange={handleChange}
                            minLength={6}
                            placeholder="Leave blank to keep current password"
                            className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((previous) => !previous)
                            }
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-stone transition-colors hover:text-ink"
                          >
                            {showPassword ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>

                        <p className="mt-2 text-xs text-stone">
                          Password must contain at least 6 characters. Leave
                          blank if you do not want to change it.
                        </p>
                      </div>

                      {/* ACCOUNT INFORMATION */}

                      <div className="border border-ink/12 bg-paper/50 p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white">
                            <ShieldCheck className="size-4 text-sage" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-ink">
                              Account information
                            </p>

                            <p className="mt-1 max-w-2xl text-xs leading-5 text-stone">
                              Your password is securely updated when you enter a
                              new password. You can also upload a new profile
                              image. Leave the password field empty to keep your
                              current password.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* SAVE BUTTON */}

                      <div className="flex justify-end border-t border-ink/10 pt-5">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Save className="size-4" />
                          )}

                          {saving ? "Saving..." : "Save changes"}
                        </button>
                      </div>
                    </form>
                  </section>
                </div>
              )}

              {/* CONFIRMATION DIALOG */}

              <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
                <AlertDialogContent className="border-2 border-ink bg-white shadow-[3px_3px_0_#211F1C]">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                      Confirm changes
                    </AlertDialogTitle>

                    <AlertDialogDescription className="text-sm leading-6 text-graphite">
                      Are you sure you want to save these changes to your
                      profile?
                      {imageFile && (
                        <span className="mt-1 block font-medium text-ink">
                          Your new profile image will also be uploaded.
                        </span>
                      )}
                      {form.password && (
                        <span className="mt-1 block font-medium text-ink">
                          Your new password will also be updated.
                        </span>
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel
                      disabled={saving}
                      className="border-2 border-ink/25 bg-transparent px-5 py-3 text-sm font-semibold text-ink shadow-none transition-colors hover:border-ink hover:bg-transparent"
                    >
                      No, cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                      onClick={handleConfirmUpdate}
                      disabled={saving}
                      className="border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 size-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Yes, save changes"
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </main>
        </div>
      </div>
    </RenterProtected>
  );
}
