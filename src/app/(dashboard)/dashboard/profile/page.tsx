"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Brain, HeartPulse, Save } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { BackButton } from "@/components/custom/common/BackButton";
import { TagListInput } from "@/components/custom/common/TagListInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  usePatientProfileQuery,
  useToggleMemoryMutation,
  useUpdatePatientProfileMutation,
} from "@/querys/usePatientQueries";
import {
  patientProfileSchema,
  type PatientProfileFormValues,
} from "@/validations/patientSchema";

const EMPTY_VALUES: PatientProfileFormValues = {
  date_of_birth: null,
  biological_sex: null,
  blood_group: null,
  height_cm: null,
  weight_kg: null,
  allergies: [],
  chronic_conditions: [],
  current_medications: [],
  medical_history_notes: null,
  preferred_language: "en",
  memory_enabled: true,
};

export default function PatientProfilePage() {
  const { data: profile, isLoading } = usePatientProfileQuery();
  const updateMutation = useUpdatePatientProfileMutation();
  const toggleMemoryMutation = useToggleMemoryMutation();

  const syncedValues: PatientProfileFormValues = profile
    ? {
        date_of_birth: profile.date_of_birth,
        biological_sex: profile.biological_sex,
        blood_group: profile.blood_group,
        height_cm: profile.height_cm,
        weight_kg: profile.weight_kg,
        allergies: profile.allergies,
        chronic_conditions: profile.chronic_conditions,
        current_medications: profile.current_medications,
        medical_history_notes: profile.medical_history_notes,
        preferred_language: profile.preferred_language,
        memory_enabled: profile.memory_enabled,
      }
    : EMPTY_VALUES;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientProfileFormValues>({
    resolver: zodResolver(patientProfileSchema),
    values: syncedValues,
  });

  const onSubmit = (values: PatientProfileFormValues) => {
    updateMutation.mutate({
      ...values,
      date_of_birth: values.date_of_birth || null,
      blood_group: values.blood_group || null,
      medical_history_notes: values.medical_history_notes || null,
    });
  };

  return (
    <main className="flex-1 overflow-y-auto custom-scrollbar bg-surface px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <BackButton href="/dashboard" label="Back to Workspace" />
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 pt-2">
                My Medical Profile
              </h1>
              <p className="text-sm text-slate-600">
                Keep your health details accurate so MediGPT avoids unsafe
                suggestions.
              </p>
            </div>
            {profile?.age_years !== null && profile?.age_years !== undefined && (
              <Badge variant="secondary" className="w-fit px-3 py-1">
                Age: {profile.age_years} yrs
              </Badge>
            )}
          </div>

          {isLoading ? (
            <Card className="card-elevated p-6 space-y-4">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </Card>
          ) : (
            <>
              {/* Patient-Controlled AI Memory Toggle */}
              <Card className="card-elevated border-emerald-100">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Brain className="h-5 w-5 text-emerald-600" />
                      AI Medical Memory
                    </CardTitle>
                    <CardDescription>
                      Allow MediGPT to remember your allergies, conditions, and
                      current medications during chats.
                    </CardDescription>
                  </div>
                  <Switch
                    aria-label="Toggle AI medical memory"
                    checked={Boolean(profile?.memory_enabled)}
                    disabled={toggleMemoryMutation.isPending}
                    onCheckedChange={(checked) =>
                      toggleMemoryMutation.mutate(checked)
                    }
                  />
                </CardHeader>
              </Card>

              {/* Demographics & Medical History Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <HeartPulse className="h-5 w-5 text-primary" />
                      Demographics &amp; Measurements
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="date_of_birth">Date of Birth</Label>
                      <Input
                        id="date_of_birth"
                        type="date"
                        className="bg-white"
                        {...register("date_of_birth", {
                          setValueAs: (v) => (v === "" ? null : v),
                        })}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="biological_sex">Biological Sex</Label>
                      <select
                        id="biological_sex"
                        className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                        {...register("biological_sex", {
                          setValueAs: (v) => (v === "" ? null : v),
                        })}
                      >
                        <option value="">Select...</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer_not_to_say">Prefer not to say</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="blood_group">Blood Group</Label>
                      <Input
                        id="blood_group"
                        placeholder="e.g. O+, A-"
                        className="bg-white"
                        {...register("blood_group", {
                          setValueAs: (v) => (v === "" ? null : v),
                        })}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="height_cm">Height (cm)</Label>
                      <Input
                        id="height_cm"
                        type="number"
                        step="0.1"
                        placeholder="e.g. 170"
                        className="bg-white"
                        {...register("height_cm", {
                          setValueAs: (v) =>
                            v === "" || Number.isNaN(Number(v)) ? null : Number(v),
                        })}
                      />
                      {errors.height_cm && (
                        <p className="text-xs text-red-600">
                          {errors.height_cm.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="weight_kg">Weight (kg)</Label>
                      <Input
                        id="weight_kg"
                        type="number"
                        step="0.1"
                        placeholder="e.g. 68"
                        className="bg-white"
                        {...register("weight_kg", {
                          setValueAs: (v) =>
                            v === "" || Number.isNaN(Number(v)) ? null : Number(v),
                        })}
                      />
                      {errors.weight_kg && (
                        <p className="text-xs text-red-600">
                          {errors.weight_kg.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="preferred_language">Preferred Language</Label>
                      <select
                        id="preferred_language"
                        className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                        {...register("preferred_language")}
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Allergies, Conditions &amp; Medications
                    </CardTitle>
                    <CardDescription>
                      Add each item individually so MediGPT can read them cleanly.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="space-y-1.5">
                      <Label>Allergies</Label>
                      <Controller
                        name="allergies"
                        control={control}
                        render={({ field }) => (
                          <TagListInput
                            items={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. Penicillin, Peanuts"
                            badgeVariant="emergency"
                          />
                        )}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Existing / Chronic Conditions</Label>
                      <Controller
                        name="chronic_conditions"
                        control={control}
                        render={({ field }) => (
                          <TagListInput
                            items={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. Type 2 Diabetes, Asthma"
                            badgeVariant="warning"
                          />
                        )}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Current Medications</Label>
                      <Controller
                        name="current_medications"
                        control={control}
                        render={({ field }) => (
                          <TagListInput
                            items={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. Metformin 500mg"
                            badgeVariant="secondary"
                          />
                        )}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="medical_history_notes">
                        Medical History Notes
                      </Label>
                      <Textarea
                        id="medical_history_notes"
                        placeholder="Past surgeries, family medical history, or important context..."
                        className="bg-white"
                        {...register("medical_history_notes", {
                          setValueAs: (v) => (v === "" ? null : v),
                        })}
                      />
                      {errors.medical_history_notes && (
                        <p className="text-xs text-red-600">
                          {errors.medical_history_notes.message}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <>
                        <Spinner size="sm" className="text-white" /> Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Medical Profile
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
  );
}
