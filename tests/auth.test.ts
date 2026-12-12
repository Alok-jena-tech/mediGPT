import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../src/validations/authSchema";

describe("Auth Zod Validation Schemas", () => {
  it("accepts valid login credentials and rejects invalid email", () => {
    expect(
      loginSchema.safeParse({ email: "user@example.com", password: "secret" })
        .success
    ).toBe(true);

    expect(
      loginSchema.safeParse({ email: "bad-email", password: "secret" }).success
    ).toBe(false);
  });

  it("enforces password min length of 8 on registration", () => {
    expect(
      registerSchema.safeParse({
        full_name: "Aarav Sharma",
        email: "aarav@example.com",
        password: "short",
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        full_name: "Aarav Sharma",
        email: "aarav@example.com",
        password: "Password123!",
      }).success
    ).toBe(true);
  });
});
