import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ContentSlot, type ContentFile } from "./ContentSlot";
import content from "../../content/v0.json";
import { ROUTES } from "../routes/routes";

describe("ContentSlot", () => {
  it("renders the placeholder with the slot id for an unapproved slot", () => {
    render(<ContentSlot slotId="tonight.quick_reference_response" />);
    expect(
      screen.getByText("REQUIRES_CONTENT_APPROVAL · tonight.quick_reference_response"),
    ).toBeInTheDocument();
  });

  it("renders a visible MISSING_SLOT box for an unknown slot id (never throws, never invents text)", () => {
    render(<ContentSlot slotId="does.not_exist" />);
    const box = screen.getByRole("note");
    expect(box).toHaveTextContent("MISSING_SLOT · does.not_exist");
    expect(box).toHaveAttribute("data-slot-status", "MISSING_SLOT");
  });

  it("renders text only when status is APPROVED and text is present", () => {
    const source: ContentFile = {
      version: "TEST",
      slots: [
        {
          id: "a",
          screen: "t",
          purpose: "p",
          status: "APPROVED",
          owner: "o",
          text: "Approved test copy",
        },
        {
          id: "b",
          screen: "t",
          purpose: "p",
          status: "REQUIRES_CONTENT_APPROVAL",
          owner: "o",
          text: "Leaked text",
        },
        { id: "c", screen: "t", purpose: "p", status: "APPROVED", owner: "o", text: null },
      ],
    };
    render(
      <>
        <ContentSlot slotId="a" source={source} />
        <ContentSlot slotId="b" source={source} />
        <ContentSlot slotId="c" source={source} />
      </>,
    );
    expect(screen.getByText("Approved test copy")).toBeInTheDocument();
    expect(screen.queryByText("Leaked text")).not.toBeInTheDocument();
    expect(screen.getByText("REQUIRES_CONTENT_APPROVAL · b")).toBeInTheDocument();
    expect(screen.getByText("REQUIRES_CONTENT_APPROVAL · c")).toBeInTheDocument();
  });
});

describe("content/v0.json", () => {
  it("is version UNAPPROVED_PLACEHOLDERS_v0 with every slot unapproved and textless", () => {
    expect(content.version).toBe("UNAPPROVED_PLACEHOLDERS_v0");
    for (const s of content.slots) {
      expect(s.status).toBe("REQUIRES_CONTENT_APPROVAL");
      expect(s.text).toBeNull();
      expect(s.owner).toBe("qualified reviewer");
    }
  });

  it("has a slot for every slotId referenced by the route table, with no duplicates", () => {
    const ids = content.slots.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of ROUTES) for (const id of r.slotIds) expect(ids).toContain(id);
  });
});
