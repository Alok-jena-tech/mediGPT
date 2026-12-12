import { describe, expect, it } from "vitest";
import { patientProfileSchema } from "../src/validations/patientSchema";

describe("Patient Profile Zod Schema", () => {
  it("validates valid profile payload and rejects out-of-range height", () => {
    const valid = patientProfileSchema.safeParse({
      date_of_birth: "1995-05-15",
      biological_sex: "female",
      blood_group: "O+",
      height_cm: 165,
      weight_kg: 58,
      allergies: ["Penicillin"],
      chronic_conditions: ["Asthma"],
      current_medications: [],
      medical_history_notes: "Healthy",
      preferred_language: "en",
      memory_enabled: true,
    });
    expect(valid.success).toBe(true);

    const invalid = patientProfileSchema.safeParse({
      date_of_birth: null,
      biological_sex: null,
      blood_group: null,
      height_cm: 10,
      weight_kg: 58,
      allergies: [],
      chronic_conditions: [],
      current_medications: [],
      medical_history_notes: null,
      preferred_language: "en",
      memory_enabled: true,
    });
    expect(invalid.success).toBe(false);
  });
});
