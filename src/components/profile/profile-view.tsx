"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, LogOut, UserRound, X } from "lucide-react";
import {
  createNewAccountAction,
  signOutAction,
  switchAccountAction,
  updatePasswordAction
} from "@/lib/actions/auth";
import {
  deleteMyDataAction,
  removeAvatarAction,
  updateProfile,
  uploadAvatarAction
} from "@/lib/actions/profile";
import { DateOfBirthFields } from "@/components/auth/date-of-birth-fields";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { TIMEZONES } from "@/lib/constants";
import type { Profile } from "@/lib/supabase/types";

const initialActionState = {
  ok: true as const,
  data: null
};

const acceptedAvatarTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxAvatarBytes = 2 * 1024 * 1024;

async function cropToSquare(file: File) {
  const image = await createImageBitmap(file);
  try {
    const cropSize = Math.min(image.width, image.height);
    if (cropSize < 1 || image.width * image.height > 40000000) {
      throw new Error("Image dimensions are too large.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image preview is unavailable.");

    context.drawImage(
      image,
      (image.width - cropSize) / 2,
      (image.height - cropSize) / 2,
      cropSize,
      cropSize,
      0,
      0,
      512,
      512
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.9);
    });
    if (!blob) throw new Error("Could not prepare this image.");

    return new File([blob], "avatar.jpg", {
      type: "image/jpeg",
      lastModified: Date.now()
    });
  } finally {
    image.close();
  }
}

export function ProfileView({
  initialProfile,
  email,
  signInMethods,
  canChangePassword
}: {
  initialProfile: Profile;
  email: string;
  signInMethods: string[];
  canChangePassword: boolean;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [dateOfBirth, setDateOfBirth] = useState(
    initialProfile.date_of_birth ?? ""
  );
  const [bio, setBio] = useState(initialProfile.bio);
  const [timezone, setTimezone] = useState(initialProfile.timezone);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatar_url);
  const [avatarPreview, setAvatarPreview] = useState(initialProfile.avatar_url);
  const [pendingAvatar, setPendingAvatar] = useState<File | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [avatarMessage, setAvatarMessage] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [passwordState, passwordAction] = useActionState(
    updatePasswordAction,
    initialActionState
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteMyDataAction,
    initialActionState
  );

  useEffect(() => {
    if (!avatarPreview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  async function handleAvatarSelection(file?: File) {
    setAvatarError("");
    setAvatarMessage("");
    setPendingAvatar(null);
    if (!file) return;

    if (!acceptedAvatarTypes.has(file.type) || file.size > maxAvatarBytes) {
      setAvatarError("Choose a JPEG, PNG or WebP image smaller than 2 MB.");
      return;
    }

    try {
      const cropped = await cropToSquare(file);
      if (cropped.size > maxAvatarBytes) {
        setAvatarError("The cropped image is larger than 2 MB.");
        return;
      }

      setPendingAvatar(cropped);
      setAvatarPreview(URL.createObjectURL(cropped));
    } catch (error) {
      console.error("Avatar image processing failed:", error);
      setAvatarError("Could not prepare that image. Choose a different one.");
    }
  }

  async function handleAvatarUpload() {
    if (!pendingAvatar) return;
    setAvatarBusy(true);
    setAvatarError("");
    setAvatarMessage("");

    try {
      const formData = new FormData();
      formData.set("file", pendingAvatar);
      const result = await uploadAvatarAction(formData);

      if (!result.ok) {
        setAvatarError(result.error);
        return;
      }

      setAvatarUrl(result.data);
      setAvatarPreview(result.data);
      setPendingAvatar(null);
      setAvatarMessage("Profile photo updated.");
      router.refresh();
    } catch (error) {
      console.error("Avatar upload failed:", error);
      setAvatarError("Could not upload your profile photo. Please try again.");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleAvatarRemove() {
    setAvatarBusy(true);
    setAvatarError("");
    setAvatarMessage("");

    try {
      const result = await removeAvatarAction(avatarUrl);
      if (!result.ok) {
        setAvatarError(result.error);
        return;
      }

      setAvatarUrl(null);
      setAvatarPreview(null);
      setPendingAvatar(null);
      setAvatarMessage("Profile photo removed.");
      router.refresh();
    } catch (error) {
      console.error("Avatar removal failed:", error);
      setAvatarError("Could not remove your profile photo. Please try again.");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleProfileSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const result = await updateProfile({
        full_name: fullName,
        date_of_birth: dateOfBirth,
        bio,
        timezone
      });

      if (!result.ok) {
        setProfileError(result.error);
        return;
      }

      setProfileMessage("Profile saved.");
      router.refresh();
    } catch (error) {
      console.error("Profile save failed:", error);
      setProfileError("Could not save your profile. Please try again.");
    } finally {
      setProfileBusy(false);
    }
  }

  const signInMethod = signInMethods.length
    ? signInMethods.join(" and ")
    : "Unknown";

  return (
    <div className="min-w-0">
      <PageHeader
        title="My profile"
        subtitle="Manage your personal details and account."
      />

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="grid min-w-0 gap-6">
          <section className="card card-pad min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <Camera className="size-5 text-[#A78300]" />
              <h2 className="text-lg font-extrabold tracking-tight">Profile photo</h2>
            </div>
            <FormMessage message={avatarError} />
            <FormMessage message={avatarMessage} tone="success" />
            <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center">
              <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-dayglow-yellow text-2xl font-extrabold text-dayglow-ink">
                {avatarPreview ? (
                  <Image
                    src={avatarPreview}
                    alt={`Profile photo preview for ${fullName}`}
                    width={96}
                    height={96}
                    unoptimized
                    className="size-full object-cover"
                  />
                ) : (
                  fullName
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("")
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold">Square crop preview</p>
                <p className="mt-1 text-xs leading-5 text-neutral-500">
                  JPEG, PNG or WebP, up to 2 MB. Images are center-cropped to a square.
                </p>
                <input
                  ref={fileInput}
                  id="avatarUpload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    void handleAvatarSelection(event.target.files?.[0]);
                  }}
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => fileInput.current?.click()}
                    disabled={avatarBusy}
                  >
                    Choose photo
                  </Button>
                  {pendingAvatar ? (
                    <Button
                      type="button"
                      onClick={handleAvatarUpload}
                      disabled={avatarBusy}
                    >
                      {avatarBusy ? "Uploading..." : "Save photo"}
                    </Button>
                  ) : null}
                  {avatarUrl ? (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleAvatarRemove}
                      disabled={avatarBusy}
                    >
                      <X className="size-4" />
                      Remove
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <section className="card card-pad min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <UserRound className="size-5 text-[#A78300]" />
              <h2 className="text-lg font-extrabold tracking-tight">Personal details</h2>
            </div>
            <form onSubmit={handleProfileSave} className="grid min-w-0 gap-4">
              <FormMessage message={profileError} />
              <FormMessage message={profileMessage} tone="success" />
              <div>
                <label className="label" htmlFor="profileFullName">Full name</label>
                <Input
                  id="profileFullName"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
              <DateOfBirthFields
                id="profileDateOfBirth"
                name="date_of_birth"
                value={dateOfBirth}
                onChange={setDateOfBirth}
              />
              <div>
                <label className="label" htmlFor="profileBio">Bio</label>
                <Textarea
                  id="profileBio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={500}
                  placeholder="A little about you"
                  className="min-h-24"
                />
              </div>
              <div>
                <label className="label" htmlFor="profileTimezone">Timezone</label>
                <Select
                  id="profileTimezone"
                  value={timezone}
                  onChange={(event) => setTimezone(event.target.value)}
                >
                  {TIMEZONES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </Select>
              </div>
              <Button type="submit" disabled={profileBusy}>
                {profileBusy ? "Saving..." : "Save profile"}
              </Button>
            </form>
          </section>
        </div>

        <div className="grid min-w-0 content-start gap-6">
          <section className="card card-pad min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <UserRound className="size-5 text-[#A78300]" />
              <h2 className="text-lg font-extrabold tracking-tight">Account</h2>
            </div>
            <dl className="grid gap-4 text-sm">
              <div className="min-w-0">
                <dt className="font-bold text-neutral-500">Email</dt>
                <dd className="mt-1 break-all font-extrabold">{email}</dd>
              </div>
              <div>
                <dt className="font-bold text-neutral-500">Sign-in method</dt>
                <dd className="mt-1 font-extrabold capitalize">{signInMethod}</dd>
              </div>
            </dl>

            {canChangePassword ? (
              <div className="mt-6 border-t border-dayglow-line pt-5">
                <h3 className="mb-4 text-sm font-extrabold">Change password</h3>
                <form action={passwordAction} className="grid gap-3">
                  <FormMessage
                    message={!passwordState.ok ? passwordState.error : passwordState.message}
                    tone={passwordState.ok ? "success" : "error"}
                  />
                  <div>
                    <label className="label" htmlFor="newPassword">New password</label>
                    <Input
                      id="newPassword"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="confirmNewPassword">Confirm password</label>
                    <Input
                      id="confirmNewPassword"
                      name="confirmation"
                      type="password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                  <SubmitButton pendingText="Updating password...">
                    Change password
                  </SubmitButton>
                </form>
              </div>
            ) : null}

            <div className="mt-6 grid gap-2 border-t border-dayglow-line pt-5">
              <form action={switchAccountAction}>
                <Button type="submit" variant="secondary" className="w-full">
                  Switch account
                </Button>
              </form>
              <form action={createNewAccountAction}>
                <Button type="submit" variant="secondary" className="w-full">
                  Create new account
                </Button>
              </form>
              <form action={signOutAction}>
                <Button type="submit" variant="ghost" className="w-full">
                  <LogOut className="size-4" />
                  Log out
                </Button>
              </form>
            </div>
          </section>

          <section className="card card-pad min-w-0 border border-red-200">
            <h2 className="text-lg font-extrabold tracking-tight text-red-700">
              Danger zone
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              Delete your DayGlow profile, records and avatar files. Your Supabase
              sign-in account itself will remain available.
            </p>
            <FormMessage message={!deleteState.ok ? deleteState.error : null} />
            {!deleteOpen ? (
              <Button
                type="button"
                variant="danger"
                className="mt-4"
                onClick={() => setDeleteOpen(true)}
              >
                Delete my data
              </Button>
            ) : (
              <form action={deleteAction} className="mt-4 grid gap-3">
                <label className="text-sm font-bold" htmlFor="deleteConfirmation">
                  Type DELETE to confirm
                </label>
                <Input
                  id="deleteConfirmation"
                  name="confirmation"
                  value={deleteConfirmation}
                  onChange={(event) => setDeleteConfirmation(event.target.value)}
                  autoComplete="off"
                  required
                />
                <div className="flex flex-wrap gap-2">
                  <SubmitButton
                    variant="danger"
                    pendingText="Deleting your data..."
                    disabled={deleteConfirmation !== "DELETE"}
                  >
                    Confirm deletion
                  </SubmitButton>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setDeleteOpen(false);
                      setDeleteConfirmation("");
                    }}
                    disabled={deletePending}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
