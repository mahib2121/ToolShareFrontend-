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
  Camera,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import OwnerProtected from "@/components/authForm/OwnerProtected";
import OwnerSidebar from "@/components/dashboard/owner/OwnerSidebar";
import OwnerHeader from "@/components/dashboard/owner/OwnerHeader";
import api from "@/lib/axios";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { imageUrl } from "@/lib/utils";

// OWNER

interface Owner {
  id: number;
  name: string;
  email: string;
  phone?: string;
  nidNumber?: string;
  profile_image?: string;
  role?: string;
  created_at?: string;
  updated_at?: string;
}

// JWT
interface OwnerToken {
  email?: string;
  password?: string;
  iat?: number;
  exp?: number;
}

// PROFILE FORM
interface ProfileForm {
  name: string;
  email: string;
  phone: string;
  nidNumber: string;
  password: string;
  profile_image: File | null;
}

// PROFILE IMAGE URL
const getProfileImageUrl = (image?: string) => {
  if (!image) {
    return "";
  }

  return imageUrl(image);
};

// COMPONENT
export default function OwnerProfilePage() {
  const [owner, setOwner] = useState<Owner | null>(null);

  const [form, setForm] = useState<ProfileForm>({
    name: "",
    email: "",
    phone: "",
    nidNumber: "",
    password: "",
    profile_image: null,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // FETCH OWNER PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("access_token");

        if (!token) {
          toast.error("Please login first");
          return;
        }

        const decoded = jwtDecode<OwnerToken>(token);

        const email = decoded.email;

        if (!email) {
          toast.error("Owner email not found. Please login again.");
          return;
        }

        const { data: ownerData } = await api.get<Owner>("/owner/me");

        if (!ownerData) {
          toast.error("Owner information not found.");
          return;
        }

        console.log("OWNER DATA:", ownerData);
        console.log("PROFILE IMAGE:", ownerData.profile_image);
        console.log(
          "PROFILE IMAGE URL:",
          getProfileImageUrl(ownerData.profile_image),
        );

        setOwner(ownerData);

        setForm({
          name: ownerData.name ?? "",
          email: ownerData.email ?? "",
          phone: ownerData.phone ?? "",
          nidNumber: ownerData.nidNumber ?? "",
          password: "",
          profile_image: null,
        });
      } catch (error) {
        console.error("Failed to load owner profile:", error);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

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
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      return;
    }

    // FILE SIZE
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Profile image must be less than 2MB");
      event.target.value = "";
      return;
    }

    // FILE TYPE
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, JPEG, PNG or WEBP images are allowed");
      event.target.value = "";
      return;
    }

    setForm((previous) => ({
      ...previous,
      profile_image: file,
    }));

    const previewUrl = URL.createObjectURL(file);

    setImagePreview((oldUrl) => {
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
      }

      return previewUrl;
    });
  };

  // CLEAN IMAGE PREVIEW
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // SUBMIT
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!owner?.id) {
      toast.error("Owner information not found");
      return;
    }

    setShowConfirm(true);
  };

  // CONFIRM UPDATE
  const handleConfirmUpdate = async () => {
    if (!owner?.id) {
      toast.error("Owner information not found");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("email", form.email);

      if (form.phone.trim()) {
        formData.append("phone", form.phone);
      }

      if (form.nidNumber.trim()) {
        formData.append("nidNumber", form.nidNumber);
      }

      if (form.password.trim()) {
        formData.append("password", form.password);
      }

      if (form.profile_image) {
        formData.append("myfile", form.profile_image);
      }

      const response = await api.patch(`/owner/update/${owner.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (!response.data) {
        toast.error("Profile updated but couldn't reload data");

        setShowConfirm(false);
        return;
      }

      console.log("UPDATED OWNER:", response.data);
      console.log("UPDATED IMAGE:", response.data.profile_image);

      setOwner(response.data);

      setForm({
        name: response.data.name ?? "",
        email: response.data.email ?? "",
        phone: response.data.phone ?? "",
        nidNumber: response.data.nidNumber ?? "",
        password: "",
        profile_image: null,
      });

      setImagePreview(null);

      setShowConfirm(false);

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("UPDATE ERROR:", error);

      if (axios.isAxiosError(error)) {
        const backendMessage = (
          error.response?.data as {
            message?: string | string[];
          }
        )?.message;

        const errorText = Array.isArray(backendMessage)
          ? backendMessage.join(", ")
          : backendMessage;

        toast.error(errorText || "Failed to update profile");
      } else {
        toast.error("Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  // RETURN
  return (
    <OwnerProtected>
      <div className="min-h-screen bg-paper text-ink">
        {/* SIDEBAR */}
        <OwnerSidebar />

        {/* MAIN AREA */}
        <div className="pt-[68px] lg:ml-[280px] lg:pt-0">
          
          {/* HEADER */}
          <OwnerHeader owner={owner} />

          {/* PAGE CONTENT */}
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1280px]">
              {/* PAGE INTRO */}

              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white px-5 py-6 sm:px-7 sm:py-7">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative">
                  <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                    Your profile
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-7 text-graphite sm:text-base">
                    Manage your personal information, account details and
                    profile image from one place.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 border border-sage/40 bg-sage/10 px-2.5 py-1 text-xs font-semibold text-sage">
                      <span className="size-1.5 rounded-full bg-sage" />
                      Account active
                    </span>

                    <span className="inline-flex items-center gap-1.5 border border-ink/15 bg-white px-2.5 py-1 text-xs font-semibold text-ink">
                      <span className="size-1.5 rounded-full bg-ochre" />
                      Owner account
                    </span>
                  </div>
                </div>
              </section>

              {/* LOADING */}
              {loading ? (
                <div className="flex min-h-[320px] items-center justify-center border-2 border-ink bg-white">
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex size-12 items-center justify-center border border-ink/15 bg-paper">
                      <Loader2 className="size-6 animate-spin text-rust" />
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
                      {/* MAIN PROFILE PHOTO */}

                      <div className="relative">
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Selected profile"
                            className="size-28 border-2 border-ink object-cover"
                          />
                        ) : owner?.profile_image ? (
                          <img
                            src={getProfileImageUrl(owner.profile_image)}
                            alt={owner.name}
                            className="size-28 border-2 border-ink object-cover"
                            onError={(event) => {
                              console.error(
                                "Owner profile image failed:",
                                event.currentTarget.src,
                              );
                            }}
                          />
                        ) : (
                          <div className="flex size-28 items-center justify-center border-2 border-ink bg-ochre/30 font-[family-name:var(--font-display)] text-4xl font-bold text-ink">
                            {owner?.name
                              ? owner.name.charAt(0).toUpperCase()
                              : "O"}
                          </div>
                        )}

                        <div className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center border-2 border-ink bg-white text-ink">
                          <Camera className="size-4" />
                        </div>
                      </div>

                      <h2 className="mt-5 font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                        {owner?.name || "Owner"}
                      </h2>

                      <p className="mt-1 max-w-full break-all text-sm text-stone">
                        {owner?.email}
                      </p>
                    </div>

                    {/* OWNER DETAILS */}

                    <div className="mt-6 space-y-2">
                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink">
                          <ShieldCheck className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Owner ID</p>

                          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                            #{owner?.id}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink">
                          <Phone className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Phone</p>

                          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                            {owner?.phone || "Not added"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 border border-ink/12 bg-paper/50 px-3.5 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink">
                          <CheckCircle2 className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-stone">Account role</p>

                          <p className="mt-0.5 truncate text-sm font-semibold text-ink capitalize">
                            {owner?.role || "Owner"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* RIGHT FORM */}

                  <section className="border-2 border-ink bg-white p-5 sm:p-6">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink">
                        <User className="size-5" />
                      </div>

                      <div>
                        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                          Personal information
                        </h2>

                        <p className="mt-0.5 text-sm text-stone">
                          Update your account information.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* NAME + EMAIL */}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-semibold text-ink"
                          >
                            Full name
                          </label>

                          <div className="relative">
                            <User className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                            <input
                              id="name"
                              name="name"
                              type="text"
                              value={form.name}
                              onChange={handleChange}
                              required
                              maxLength={150}
                              placeholder="Enter your full name"
                              className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                            />
                          </div>
                        </div>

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
                              inputMode="numeric"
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
                          <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />

                          <input
                            id="password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            minLength={6}
                            placeholder="Enter a new password"
                            className="w-full border border-ink/20 bg-paper/60 py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                          />
                        </div>

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-stone">
                          <ShieldCheck className="size-3.5 text-sage" />
                          Leave empty to keep your current password.
                        </p>
                      </div>

                      {/* PROFILE IMAGE */}

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-ink">
                          Profile image
                        </label>

                        {/* UPLOAD AREA */}

                        <label
                          htmlFor="profile_image"
                          className="group flex min-h-[110px] cursor-pointer items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-5 py-5 transition-colors hover:border-ink"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink">
                              <Camera className="size-5" />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-ink">
                                Choose a profile image
                              </p>

                              <p className="mt-1 text-xs text-stone">
                                Click here to upload a new photo
                              </p>

                              <p className="mt-1 text-xs text-stone">
                                JPG · JPEG · PNG · WEBP · Max 2MB
                              </p>
                            </div>
                          </div>

                          <input
                            id="profile_image"
                            name="profile_image"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                        </label>

                        {/* SELECTED FILE */}

                        {form.profile_image && (
                          <div className="mt-3 flex items-center gap-3 border border-sage/40 bg-sage/10 px-3.5 py-2.5">
                            <CheckCircle2 className="size-4 shrink-0 text-sage" />

                            <div className="min-w-0">
                              <p className="text-xs text-stone">
                                New image selected
                              </p>

                              <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                                {form.profile_image.name}
                              </p>
                            </div>
                          </div>
                        )}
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
                <AlertDialogContent className="border-2 border-ink bg-white">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                      Save profile changes?
                    </AlertDialogTitle>

                    <AlertDialogDescription className="text-sm leading-6 text-graphite">
                      Are you sure you want to save these changes to your
                      profile? Please make sure all the information is correct
                      before continuing.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel
                      disabled={saving}
                      className="h-auto border-2 border-ink/25 bg-transparent px-5 py-3 text-sm font-semibold text-ink shadow-none transition-colors hover:border-ink hover:bg-transparent"
                    >
                      Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                      onClick={handleConfirmUpdate}
                      disabled={saving}
                      className="h-auto border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 size-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save changes"
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </main>
        </div>
      </div>
    </OwnerProtected>
  );
}
