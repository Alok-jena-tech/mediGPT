export type BiologicalSex = "male" | "female" | "other" | "prefer_not_to_say";

export interface PatientProfile {
  user_id: string;
  full_name: string;
  email: string;
  age_years: number | null;
  date_of_birth: string | null;
  biological_sex: BiologicalSex | null;
  blood_group: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  allergies: string[];
  chronic_conditions: string[];
  current_medications: string[];
  medical_history_notes: string | null;
  preferred_language: string;
  memory_enabled: boolean;
  updated_at: string | null;
}

export interface PatientProfileUpdate {
  date_of_birth: string | null;
  biological_sex: BiologicalSex | null;
  blood_group: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  allergies: string[];
  chronic_conditions: string[];
  current_medications: string[];
  medical_history_notes: string | null;
  preferred_language: string;
  memory_enabled: boolean;
}
