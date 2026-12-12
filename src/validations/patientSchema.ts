import { z } from "zod";

export const patientProfileSchema = z.object({
  date_of_birth: z.string().nullable(),
  biological_sex: z
    .enum(["male", "female", "other", "prefer_not_to_say"])
    .nullable(),
  blood_group: z.string().max(10, "Blood group is too long").nullable(),
  height_cm: z
    .number()
    .min(30, "Height must be at least 30 cm")
    .max(300, "Height must be at most 300 cm")
    .nullable(),
  weight_kg: z
    .number()
    .min(1, "Weight must be at least 1 kg")
    .max(500, "Weight must be at most 500 kg")
    .nullable(),
  allergies: z.array(z.string()),
  chronic_conditions: z.array(z.string()),
  current_medications: z.array(z.string()),
  medical_history_notes: z
    .string()
    .max(4000, "Notes must be under 4000 characters")
    .nullable(),
  preferred_language: z.string().min(2).max(20),
  memory_enabled: z.boolean(),
});

export type PatientProfileFormValues = z.infer<typeof patientProfileSchema>;
