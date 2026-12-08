"use client";

import { useState } from "react";
import {
  Database,
  Download,
  KeyRound,
  Shield,
  User
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { FormMessage } from "@/components/ui/form-message";
import { useToast } from "@/components/ui/toast";
import { updatePasswordAction } from "@/lib/actions/auth";
import { updateProfile } from "@/lib/actions/profile";
import { exportAccountData } from "@/lib/actions/export";
import { downloadBlob, stamp } from "@/lib/export-client";
import { TIMEZONES } from "@/lib/constants";
import type { Profile } from "@/lib/supabase/types";

export function SettingsView({
  initialProfile,
  email
}: {
  initialProfile: Profile | null;
  email: string;
}) {
  const { notify } = useToast();
  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [timezone, setTimezone] = useState(initialProfile?.timezone ?? "Asia/Kolkata");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const [exporting, setExporting] = useState(false);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    setProfileErr("");

    const result = await updateProfile({
      full_name: fullName,
      bio,
      timezone
    });

    setSavingProfile(false);

    if (!result.ok) {
      setProfileErr(result.error);
      return;
    }

    setProfileMsg("Profile saved.");
    notify("Profile saved.");
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault();

    if (newPw !== confirmPw) {
      setPwErr("Passwords do not match.");
      return;
    }

    setSavingPw(true);
    setPwMsg("");
    setPwErr("");

    const formData = new FormData();
    formData.set("password", newPw);
    formData.set("confirmation", confirmPw);

    const result = await updatePasswordAction({ ok: true, data: null }, formData);

    setSavingPw(false);

    if (!result.ok) {
      setPwErr(result.error);
      return;
    }

    setPwMsg("Password updated.");
    setNewPw("");
    setConfirmPw("");
    notify("Password updated.");
  }

  async function handleExport() {
    setExporting(true);
    const result = await exportAccountData();
    setExporting(false);

    if (!result.ok) {
      notify(result.error, "error");
      return;
    }

    downloadBlob(
      JSON.stringify(result.data, null, 2),
      "dayglow-backup-" + stamp() + ".json",
      "application/json"
    );
    notify("Backup downloaded.");
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Profile and preferences"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section className="card card-pad">
          <div className="mb-5 flex items-center gap-3">
            <User className="size-5 text-[#A78300]" />
            <h2 className="text-lg font-extrabold tracking-tight">Profile</h2>
          </div>

          <form onSubmit={handleProfileSave} className="grid gap-4">
            <FormMessage message={profileErr} tone="error" />
            <FormMessage message={profileMsg} tone="success" />

            <div>
              <label className="label">Full name</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Email address</label>
              <Input value={email} disabled className="opacity-60" />
              <p className="mt-1 text-xs font-semibold text-neutral-500">
                Email cannot be changed here.
              </p>
            </div>

            <div>
              <label className="label">Bio</label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell yourself something"
                className="min-h-20"
              />
            </div>

            <div>
              <label className="label">Timezone</label>
              <Select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Select>
            </div>

            <Button type="submit" disabled={savingProfile} className="mt-1">
              {savingProfile ? "Saving..." : "Save profile"}
            </Button>
          </form>
        </section>

        <div className="grid gap-6">
          <section className="card card-pad">
            <div className="mb-5 flex items-center gap-3">
              <KeyRound className="size-5 text-[#A78300]" />
              <h2 className="text-lg font-extrabold tracking-tight">Change password</h2>
            </div>

            <form onSubmit={handlePasswordSave} className="grid gap-4">
              <FormMessage message={pwErr} tone="error" />
              <FormMessage message={pwMsg} tone="success" />

              <div>
                <label className="label">New password</label>
                <Input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div>
                <label className="label">Confirm new password</label>
                <Input
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <Button type="submit" disabled={savingPw}>
                {savingPw ? "Updating..." : "Update password"}
              </Button>
            </form>
          </section>

          <section className="card card-pad">
            <div className="mb-5 flex items-center gap-3">
              <Database className="size-5 text-[#A78300]" />
              <h2 className="text-lg font-extrabold tracking-tight">Your data</h2>
            </div>

            <p className="mb-4 text-sm font-semibold leading-6 text-neutral-600">
              Stored in Supabase PostgreSQL with Row Level Security. Nothing is kept in localStorage.
            </p>

            <div className="mb-4 flex items-start gap-3 rounded-2xl bg-dayglow-cream p-4">
              <Shield className="mt-0.5 size-5 shrink-0 text-[#A78300]" />
              <p className="text-xs font-semibold leading-5 text-neutral-600">
                Secured with Supabase Auth + Row Level Security.
              </p>
            </div>

            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={exporting}
              className="w-full"
            >
              <Download className="size-4" />
              {exporting ? "Preparing backup..." : "Download full backup"}
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
