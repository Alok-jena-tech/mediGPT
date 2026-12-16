import { describe, expect, it } from "vitest";
import { isImageAttachmentFile, parseSSEBlock } from "@/apis/chat";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";

describe("parseSSEBlock", () => {
  it("parses meta event payloads including RAG citations", () => {
    const block =
      'event: meta\ndata: {"emergency_alert": true, "emergency_message": "Call emergency services.", "citations": [{"index": 1, "document_title": "WHO Guide", "source_name": "WHO", "page": 4, "score": 0.91, "snippet": "Check symptoms."}]}';
    const parsed = parseSSEBlock(block);

    expect(parsed).toEqual({
      event: "meta",
      data: {
        emergency_alert: true,
        emergency_message: "Call emergency services.",
        citations: [
          {
            index: 1,
            document_title: "WHO Guide",
            source_name: "WHO",
            page: 4,
            score: 0.91,
            snippet: "Check symptoms.",
          },
        ],
      },
    });
  });

  it("parses token event payloads", () => {
    const block = 'event: token\ndata: {"token": "Hello"}';
    const parsed = parseSSEBlock(block);

    expect(parsed).toEqual({
      event: "token",
      data: { token: "Hello" },
    });
  });

  it("parses done event payloads with follow_ups", () => {
    const block =
      'event: done\ndata: {"conversation_title": "Headache", "message": {"id": "123", "follow_ups": ["Question 1?"]}}';
    const parsed = parseSSEBlock(block);

    expect(parsed).toEqual({
      event: "done",
      data: {
        conversation_title: "Headache",
        message: { id: "123", follow_ups: ["Question 1?"] },
      },
    });
  });

  it("parses error event payloads and ignores invalid or empty blocks", () => {
    expect(
      parseSSEBlock('event: error\ndata: {"detail": "Missing GROQ_API_KEY"}')
    ).toEqual({
      event: "error",
      data: { detail: "Missing GROQ_API_KEY" },
    });

    expect(parseSSEBlock(": keep-alive comment")).toBeNull();
    expect(parseSSEBlock("event: token\ndata: not-valid-json")).toBeNull();
  });
});

describe("Image observation chat helpers", () => {
  it("builds stream-image endpoint and detects supported image files", () => {
    expect(ENDPOINTS.CHAT.STREAM_IMAGE("conv-42")).toBe(
      "/chat/conversations/conv-42/stream-image"
    );
    expect(isImageAttachmentFile({ name: "rash.png", type: "image/png" })).toBe(
      true
    );
    expect(isImageAttachmentFile({ name: "scan.jpg" })).toBe(true);
    expect(isImageAttachmentFile({ name: "lab.pdf", type: "application/pdf" })).toBe(
      false
    );
  });
});
