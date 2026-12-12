"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchPatientProfile,
  toggleMemoryPreference,
  updatePatientProfile,
} from "@/apis/patient";
import { toast } from "@/hooks/use-professional-toast";
import { useAuthStore } from "@/store/authStore";
import type { PatientProfileUpdate } from "@/types/patient";

const PROFILE_KEY = ["patient-profile"] as const;

export function usePatientProfileQuery() {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: fetchPatientProfile,
    enabled: Boolean(accessToken),
  });
}

export function useUpdatePatientProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PatientProfileUpdate) => updatePatientProfile(data),
    onSuccess: (updated) => {
      queryClient.setQueryData(PROFILE_KEY, updated);
      toast.success("Profile Saved", "Your medical profile has been updated.");
    },
  });
}

export function useToggleMemoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memoryEnabled: boolean) => toggleMemoryPreference(memoryEnabled),
    onSuccess: (updated) => {
      queryClient.setQueryData(PROFILE_KEY, updated);
      toast.info(
        updated.memory_enabled ? "AI Memory Enabled" : "AI Memory Paused",
        updated.memory_enabled
          ? "MediGPT can use your allergies & conditions for safer guidance."
          : "MediGPT will not use your profile history in chats."
      );
    },
  });
}
