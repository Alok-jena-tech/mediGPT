import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import type { PatientProfile, PatientProfileUpdate } from "@/types/patient";

export async function fetchPatientProfile(): Promise<PatientProfile> {
  const response = await apiClient.get<PatientProfile>(ENDPOINTS.PATIENT.PROFILE);
  return response.data;
}

export async function updatePatientProfile(
  data: PatientProfileUpdate
): Promise<PatientProfile> {
  const response = await apiClient.put<PatientProfile>(
    ENDPOINTS.PATIENT.PROFILE,
    data
  );
  return response.data;
}

export async function toggleMemoryPreference(
  memoryEnabled: boolean
): Promise<PatientProfile> {
  const response = await apiClient.patch<PatientProfile>(
    ENDPOINTS.PATIENT.MEMORY_PREFERENCE,
    { memory_enabled: memoryEnabled }
  );
  return response.data;
}
