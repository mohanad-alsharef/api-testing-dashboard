import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { HeadersEditor, headersToRecord } from "../components/HeadersEditor";

describe("HeadersEditor", () => {
  it("renders header rows and converts to record", () => {
    const onChange = vi.fn();
    render(
      <HeadersEditor
        rows={[{ key: "Authorization", value: "Bearer x" }]}
        onChange={onChange}
      />
    );
    expect(screen.getByDisplayValue("Authorization")).toBeInTheDocument();
    const record = headersToRecord([
      { key: "Authorization", value: "Bearer x" },
      { key: "", value: "skip" },
    ]);
    expect(record).toEqual({ Authorization: "Bearer x" });
  });

  it("calls onChange when adding header", () => {
    const onChange = vi.fn();
    render(<HeadersEditor rows={[]} onChange={onChange} />);
    fireEvent.click(screen.getByText("+ Add header"));
    expect(onChange).toHaveBeenCalled();
  });
});
