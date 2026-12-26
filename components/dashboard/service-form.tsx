"use client";

import * as React from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, SERVICE_MODES } from "@/lib/constants";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { Service, ServiceMode } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ServiceFormValues {
  title: string;
  category: string;
  description: string;
  basePrice: string;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  image: string;
}

export type ServiceFormErrors = Partial<Record<keyof ServiceFormValues, string>>;

export const EMPTY_SERVICE_FORM: ServiceFormValues = {
  title: "",
  category: "",
  description: "",
  basePrice: "",
  estimatedDuration: "",
  serviceMode: "",
  serviceArea: "",
  image: "",
};

export function serviceToForm(service: Service): ServiceFormValues {
  return {
    title: service.title,
    category: service.category,
    description: service.description,
    basePrice: String(service.basePrice),
    estimatedDuration: service.estimatedDuration,
    serviceMode: service.serviceMode,
    serviceArea: service.serviceArea,
    image: service.image,
  };
}

export function validateServiceForm(values: ServiceFormValues): ServiceFormErrors {
  const errors: ServiceFormErrors = {};
  if (values.title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  if (!CATEGORIES.includes(values.category as (typeof CATEGORIES)[number])) {
    errors.category = "Choose a category";
  }
  if (values.description.trim().length < 10) {
    errors.description = "Describe the service in at least 10 characters";
  }
  const price = Number(values.basePrice);
  if (!values.basePrice.trim() || !Number.isFinite(price) || price <= 0) {
    errors.basePrice = "Base price must be a number greater than 0";
  }
  if (values.estimatedDuration.trim().length < 2) {
    errors.estimatedDuration = "Estimated duration is required";
  }
  if (!SERVICE_MODES.includes(values.serviceMode as ServiceMode)) {
    errors.serviceMode = "Choose a service mode";
  }
  if (values.serviceArea.trim().length < 2) errors.serviceArea = "Service area is required";
  if (!/^https?:\/\/[^\s]+$/i.test(values.image.trim())) {
    errors.image = "Upload a service image";
  }
  return errors;
}

// Converts validated form values into the JSON payload expected by the API.
export function toServicePayload(values: ServiceFormValues) {
  return {
    title: values.title.trim(),
    category: values.category,
    description: values.description.trim().slice(0, 3000),
    basePrice: Math.round(Number(values.basePrice) * 100) / 100,
    estimatedDuration: values.estimatedDuration.trim(),
    serviceMode: values.serviceMode,
    serviceArea: values.serviceArea.trim(),
    image: values.image.trim(),
  };
}

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function ServiceFormFields({
  values,
  onChange,
  errors,
  idPrefix,
  technician,
}: {
  values: ServiceFormValues;
  onChange: (patch: Partial<ServiceFormValues>) => void;
  errors: ServiceFormErrors;
  idPrefix: string;
  technician?: { name: string; email: string };
}) {
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  function set<K extends keyof ServiceFormValues>(key: K, value: ServiceFormValues[K]) {
    onChange({ [key]: value } as Partial<ServiceFormValues>);
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      set("image", url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  const descLength = values.description.trim().length;

  return (
    <div className="space-y-4">
      {technician && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-technician-name`}>Technician name</Label>
            <Input
              id={`${idPrefix}-technician-name`}
              className="h-10 bg-muted/50"
              value={technician.name}
              readOnly
              disabled
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-technician-email`}>Technician email</Label>
            <Input
              id={`${idPrefix}-technician-email`}
              className="h-10 bg-muted/50"
              value={technician.email}
              readOnly
              disabled
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-title`}>Service title</Label>
        <Input
          id={`${idPrefix}-title`}
          className="h-10"
          placeholder="e.g. iPhone Screen Replacement"
          value={values.title}
          aria-invalid={Boolean(errors.title)}
          onChange={(event) => set("title", event.target.value)}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-category`}>Category</Label>
          <select
            id={`${idPrefix}-category`}
            value={values.category}
            onChange={(event) => set("category", event.target.value)}
            className={cn(FIELD_CLASS, "bg-card")}
            aria-invalid={Boolean(errors.category)}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-mode`}>Service mode</Label>
          <select
            id={`${idPrefix}-mode`}
            value={values.serviceMode}
            onChange={(event) => set("serviceMode", event.target.value)}
            className={cn(FIELD_CLASS, "bg-card")}
            aria-invalid={Boolean(errors.serviceMode)}
          >
            <option value="">Select a mode</option>
            {SERVICE_MODES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          {errors.serviceMode && <p className="text-xs text-destructive">{errors.serviceMode}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-price`}>Base price (USD)</Label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
              $
            </span>
            <Input
              id={`${idPrefix}-price`}
              type="number"
              min="1"
              step="0.01"
              inputMode="decimal"
              className="h-10 pl-7"
              placeholder="45"
              value={values.basePrice}
              aria-invalid={Boolean(errors.basePrice)}
              onChange={(event) => set("basePrice", event.target.value)}
            />
          </div>
          {errors.basePrice && <p className="text-xs text-destructive">{errors.basePrice}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-duration`}>Estimated duration</Label>
          <Input
            id={`${idPrefix}-duration`}
            className="h-10"
            placeholder="e.g. 1-2 hours"
            value={values.estimatedDuration}
            aria-invalid={Boolean(errors.estimatedDuration)}
            onChange={(event) => set("estimatedDuration", event.target.value)}
          />
          {errors.estimatedDuration && (
            <p className="text-xs text-destructive">{errors.estimatedDuration}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-area`}>Service area</Label>
        <Input
          id={`${idPrefix}-area`}
          className="h-10"
          placeholder="e.g. Dhanmondi, Dhaka"
          value={values.serviceArea}
          aria-invalid={Boolean(errors.serviceArea)}
          onChange={(event) => set("serviceArea", event.target.value)}
        />
        {errors.serviceArea && <p className="text-xs text-destructive">{errors.serviceArea}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor={`${idPrefix}-description`}>Description</Label>
          <span className={cn("text-xs", descLength >= 10 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
            {descLength}/10 min
          </span>
        </div>
        <Textarea
          id={`${idPrefix}-description`}
          rows={4}
          placeholder="What does this service include, which devices do you cover and what warranty do you offer?"
          value={values.description}
          aria-invalid={Boolean(errors.description)}
          onChange={(event) => set("description", event.target.value)}
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-image`}>Service image</Label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted/50 sm:w-40">
            {values.image && /^https?:\/\//i.test(values.image) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={values.image} alt="Service preview" className="size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                <ImagePlus className="size-5" /> No image yet
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <input
              ref={fileRef}
              id={`${idPrefix}-image`}
              type="file"
              accept="image/*"
              className="hidden"
              aria-invalid={Boolean(errors.image)}
              onChange={handleFile}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-lg"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? <Spinner /> : <ImagePlus className="size-4" />}
                {uploading ? "Uploading…" : values.image ? "Replace image" : "Upload image"}
              </Button>
              <span className="text-xs text-muted-foreground">JPG, PNG or WebP up to 5 MB</span>
            </div>
            {errors.image && <p className="text-xs text-destructive">{errors.image}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
