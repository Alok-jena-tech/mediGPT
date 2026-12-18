import { describe, expect, it } from "vitest";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";

describe("Admin Revenue & AI Cost Analytics Endpoints", () => {
  it("exposes usage analytics endpoint", () => {
    expect(ENDPOINTS.ADMIN.USAGE_ANALYTICS).toBe("/admin/analytics/usage");
  });
});
