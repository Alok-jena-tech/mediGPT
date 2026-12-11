import { describe, expect, it } from "vitest";
import { cn } from "../src/lib/utils";
import { useAuthStore } from "../src/store/authStore";
import { useUIStore } from "../src/store/uiStore";

describe("Frontend Foundation Utilities & Stores", () => {
  it("merges Tailwind classes cleanly with cn()", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("deduplicates identical toasts within 2 seconds in uiStore", () => {
    useUIStore.getState().clearAllToasts();
    const firstId = useUIStore.getState().addToast({
      title: "Saved",
      description: "Profile updated",
      variant: "success",
    });
    const dupId = useUIStore.getState().addToast({
      title: "Saved",
      description: "Profile updated",
      variant: "success",
    });

    expect(firstId).toBeTruthy();
    expect(dupId).toBeNull();
    expect(useUIStore.getState().toasts).toHaveLength(1);
  });

  it("stores and clears session state in authStore", () => {
    useAuthStore.getState().setSession(
      {
        id: "user-1",
        email: "patient@example.com",
        role: "patient",
        isEmailVerified: true,
      },
      "access-jwt-token"
    );

    expect(useAuthStore.getState().accessToken).toBe("access-jwt-token");
    expect(useAuthStore.getState().user?.role).toBe("patient");

    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
