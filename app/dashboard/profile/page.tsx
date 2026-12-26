"use client";

import * as React from "react";
import { BadgeCheck, Camera, ImagePlus, Mail, Save, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/lib/constants";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { AdminUser, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type FormState = {
  name: string;
  phone: string;
  area: string;
  bio: string;
  image: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const ROLE_BADGE: Record<Role, string> = {
  customer: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  technician: "bg-primary/10 text-primary",
  admin: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
};

export default function ProfilePage() {
  const { data: session, isPending, refetch } = useSession();

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        role?: Role;
        phone?: string;
        area?: string;
        bio?: string;
        image?: string | null;
      }
    | undefined;
  const role = (user?.role ?? "customer") as Role;

  const [form, setForm] = React.useState<FormState>({
    name: "",
    phone: "",
    area: "",
    bio: "",
    image: "",
  });
  const [initial, setInitial] = React.useState<FormState | null>(null);
  const [errors, setErrors] = React.useState<Errors>({});
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  // Populate the form once the session user is available.
  React.useEffect(() => {
    if (!user || initial) return;
    const next: FormState = {
      name: user.name ?? "",
      phone: user.phone ?? "",
      area: user.area ?? "",
      bio: user.bio ?? "",
      image: user.image ?? "",
    };
    setForm(next);
    setInitial(next);
  }, [user, initial]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const next: Errors = {};
    const name = form.name.trim();
    if (name.length < 2) next.name = "Name must be at least 2 characters";
    else if (name.length > 80) next.name = "Name must be 80 characters or fewer";

    const phone = form.phone.trim();
    if (phone && !/^[+\d][\d\s-]{5,19}$/.test(phone)) next.phone = "Enter a valid phone number";

    if (form.bio.length > 600) next.bio = "Bio must be 600 characters or fewer";
    if (form.image.trim() && !/^https?:\/\/[^\s]+$/i.test(form.image.trim())) {
      next.image = "Enter a valid http(s) image URL or upload a photo";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setField("image", url);
      toast.success("Photo uploaded — save changes to apply it");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!user || !validate()) return;

    setSaving(true);
    try {
      const updated = await api<AdminUser>("/api/users/profile", {
        method: "PATCH",
        body: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          area: form.area.trim(),
          bio: form.bio.trim(),
          image: form.image.trim(),
        },
      });
      const next: FormState = {
        name: updated.name ?? "",
        phone: updated.phone ?? "",
        area: updated.area ?? "",
        bio: updated.bio ?? "",
        image: updated.image ?? "",
      };
      setForm(next);
      setInitial(next);
      await refetch();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update your profile");
    } finally {
      setSaving(false);
    }
  }

  const dirty =
    initial !== null &&
    (Object.keys(form) as (keyof FormState)[]).some((key) => form[key] !== initial[key]);

  if (isPending || !user || !initial) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Update Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your contact details up to date so customers and technicians can reach you.
        </p>
      </div>

      {/* Summary card */}
      <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        {form.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={form.image}
            alt={form.name || "Profile photo"}
            className="size-20 shrink-0 rounded-2xl border object-cover"
          />
        ) : (
          <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
            {(form.name || user.name || "U").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-xl font-bold">{form.name || user.name}</h2>
            <Badge variant="secondary" className={cn("rounded-full text-xs font-semibold", ROLE_BADGE[role])}>
              {ROLE_LABELS[role]}
            </Badge>
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Mail className="size-4" /> {user.email}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {role === "technician"
              ? "Your name, area and bio are shown on your public service pages."
              : role === "admin"
                ? "You have full admin access to users, services, bookings and transactions."
                : "Your name and phone are shared with the technician when you request a repair."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full name</Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="profile-name"
                className="h-10 pl-9"
                value={form.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => setField("name", event.target.value)}
              />
            </div>
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="profile-email" className="h-10 pl-9" value={user.email} readOnly disabled />
            </div>
            <p className="text-xs text-muted-foreground">Email is used to sign in and cannot be changed here.</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone number</Label>
            <Input
              id="profile-phone"
              className="h-10"
              placeholder="+880 17xx-xxxxxx"
              value={form.phone}
              aria-invalid={Boolean(errors.phone)}
              onChange={(event) => setField("phone", event.target.value)}
            />
            {errors.phone ? (
              <p className="text-xs text-destructive">{errors.phone}</p>
            ) : (
              <p className="text-xs text-muted-foreground">Shown to the technician after you request a repair.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-area">Area / city</Label>
            <Input
              id="profile-area"
              className="h-10"
              placeholder="e.g. Dhanmondi, Dhaka"
              value={form.area}
              onChange={(event) => setField("area", event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {role === "technician"
                ? "Displayed on your public technician profile."
                : "Pre-fills the address when you request a repair."}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="profile-bio">
              {role === "technician" ? "Professional bio" : "About you"}
            </Label>
            <span
              className={cn(
                "text-xs",
                form.bio.length > 600 ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {form.bio.length}/600
            </span>
          </div>
          <Textarea
            id="profile-bio"
            rows={4}
            placeholder={
              role === "technician"
                ? "Share your experience, certifications and the repairs you specialise in…"
                : "A short note about yourself (optional)…"
            }
            value={form.bio}
            aria-invalid={Boolean(errors.bio)}
            onChange={(event) => setField("bio", event.target.value)}
          />
          {errors.bio ? (
            <p className="text-xs text-destructive">{errors.bio}</p>
          ) : (
            role === "technician" && (
              <p className="text-xs text-muted-foreground">Shown to customers on your service pages.</p>
            )
          )}
        </div>

        <div className="mt-5 space-y-2">
          <Label htmlFor="profile-image">Profile photo</Label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              {form.image && /^https?:\/\//i.test(form.image) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.image}
                  alt="Profile preview"
                  className="size-20 rounded-2xl border object-cover"
                />
              ) : (
                <span className="grid size-20 place-items-center rounded-2xl border bg-muted/50 text-muted-foreground">
                  <Camera className="size-6" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <Input
                id="profile-image"
                className="h-10"
                placeholder="https://example.com/your-photo.jpg"
                value={form.image}
                aria-invalid={Boolean(errors.image)}
                onChange={(event) => setField("image", event.target.value)}
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-lg"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? <Spinner /> : <ImagePlus className="size-4" />}
                  {uploading ? "Uploading…" : "Upload photo"}
                </Button>
                {form.image && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-9 rounded-lg"
                    onClick={() => setField("image", "")}
                  >
                    Remove photo
                  </Button>
                )}
                <span className="text-xs text-muted-foreground">JPG, PNG or WebP up to 5 MB</span>
              </div>
              {errors.image && <p className="text-xs text-destructive">{errors.image}</p>}
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            {role === "technician" ? (
              <>
                <BadgeCheck className="size-4 text-primary" /> Verified technician account
              </>
            ) : role === "admin" ? (
              <>
                <ShieldCheck className="size-4 text-primary" /> Administrator account
              </>
            ) : (
              <>
                <BadgeCheck className="size-4 text-primary" /> Customer account
              </>
            )}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {dirty && (
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl"
                disabled={saving}
                onClick={() => {
                  if (initial) setForm(initial);
                  setErrors({});
                }}
              >
                Reset
              </Button>
            )}
            <Button type="submit" className="h-10 rounded-xl" disabled={saving || !dirty}>
              {saving ? <Spinner /> : <Save className="size-4" />}
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
