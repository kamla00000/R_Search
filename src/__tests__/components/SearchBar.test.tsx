import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "@/components/search/SearchBar";

const mockPush = vi.fn();
const mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
}));

beforeEach(() => {
  mockPush.mockReset();
});

describe("SearchBar", () => {
  it("renders search input and button", () => {
    render(<SearchBar />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "検索" })).toBeInTheDocument();
  });

  it("displays defaultValue in input", () => {
    render(<SearchBar defaultValue="react" />);
    expect(screen.getByRole("searchbox")).toHaveValue("react");
  });

  it("navigates to /search?q= on form submission", async () => {
    const user = userEvent.setup();
    render(<SearchBar />);

    const input = screen.getByRole("searchbox");
    await user.type(input, "next.js");

    const form = screen.getByRole("search");
    fireEvent.submit(form);

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("/search?")
    );
    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("q=next.js")
    );
    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("page=1")
    );
  });

  it("does not navigate when query is empty", () => {
    render(<SearchBar defaultValue="" />);
    const form = screen.getByRole("search");
    fireEvent.submit(form);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("does not navigate when query is only whitespace", async () => {
    const user = userEvent.setup();
    render(<SearchBar />);
    await user.type(screen.getByRole("searchbox"), "   ");
    fireEvent.submit(screen.getByRole("search"));
    expect(mockPush).not.toHaveBeenCalled();
  });
});
