import { describe, expect, it } from "vitest";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";

describe("Voice Assistant Endpoints", () => {
  it("builds voice language, session, and turn endpoints cleanly", () => {
    expect(ENDPOINTS.VOICE.LANGUAGES).toBe("/voice/languages");
    expect(ENDPOINTS.VOICE.SESSIONS).toBe("/voice/sessions");
    expect(ENDPOINTS.VOICE.SESSION("sess-1")).toBe("/voice/sessions/sess-1");
    expect(ENDPOINTS.VOICE.TURNS("sess-1")).toBe("/voice/sessions/sess-1/turns");
  });
});
