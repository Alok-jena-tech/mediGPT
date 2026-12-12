"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { fetchMe, loginUser, registerUser } from "@/apis/auth";
import { toast } from "@/hooks/use-professional-toast";
import { useAuthStore } from "@/store/authStore";
import type { LoginRequest, RegisterRequest } from "@/types/auth";

export function useLoginMutation() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (data: LoginRequest) => loginUser(data),
    onSuccess: (data) => {
      setSession(data.user, data.access_token);
      toast.success("Welcome back!", `Signed in as ${data.user.full_name}`);
      router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
    },
  });
}

export function useRegisterMutation() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (data: RegisterRequest) => registerUser(data),
    onSuccess: (data) => {
      setSession(data.user, data.access_token);
      toast.success("Account created!", "Welcome to MediGPT.");
      router.push("/dashboard");
    },
  });
}

export function useMeQuery(enabled = true) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery({
    queryKey: ["auth-me"],
    queryFn: async () => {
      const user = await fetchMe();
      setUser(user);
      return user;
    },
    enabled: enabled && Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return () => {
    clearAuth();
    queryClient.clear();
    toast.info("Logged out", "You have been signed out safely.");
    router.push("/login");
  };
}
