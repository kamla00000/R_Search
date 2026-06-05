import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RepoCard } from "@/components/search/RepoCard";
import type { Repository } from "@/types/github";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/search",
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ""} />
  ),
}));

const mockRepo: Repository = {
  id: 42,
  name: "react",
  full_name: "facebook/react",
  owner: {
    id: 1,
    login: "facebook",
    avatar_url: "https://avatars.githubusercontent.com/u/1",
    html_url: "https://github.com/facebook",
    type: "Organization",
  },
  description: "The library for web and native user interfaces.",
  html_url: "https://github.com/facebook/react",
  language: "JavaScript",
  stargazers_count: 230000,
  watchers_count: 230000,
  forks_count: 47000,
  open_issues_count: 900,
  topics: ["javascript", "react"],
  visibility: "public",
  default_branch: "main",
  updated_at: "2024-01-01T00:00:00Z",
  created_at: "2013-05-24T00:00:00Z",
};

beforeEach(() => {
  localStorage.clear();
});

describe("RepoCard", () => {
  it("renders repo name and owner", () => {
    render(<RepoCard repo={mockRepo} />);
    expect(screen.getByText("react")).toBeInTheDocument();
    expect(screen.getByText("facebook")).toBeInTheDocument();
  });

  it("renders description", () => {
    render(<RepoCard repo={mockRepo} />);
    expect(
      screen.getByText("The library for web and native user interfaces.")
    ).toBeInTheDocument();
  });

  it("renders language", () => {
    render(<RepoCard repo={mockRepo} />);
    expect(screen.getByText("JavaScript")).toBeInTheDocument();
  });

  it("renders formatted star count", () => {
    render(<RepoCard repo={mockRepo} />);
    expect(screen.getByText("230.0k")).toBeInTheDocument();
  });

  it("links to the correct detail page", () => {
    render(<RepoCard repo={mockRepo} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/repo/facebook/react");
  });

  it("renders owner avatar", () => {
    render(<RepoCard repo={mockRepo} />);
    const img = screen.getByAltText("facebook のアバター");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", mockRepo.owner.avatar_url);
  });

  it("toggles favorite on button click", async () => {
    render(<RepoCard repo={mockRepo} />);

    const favBtn = screen.getByRole("button", { name: "お気に入りに追加" });
    expect(favBtn).toBeInTheDocument();

    fireEvent.click(favBtn);

    expect(
      screen.getByRole("button", { name: "お気に入りから削除" })
    ).toBeInTheDocument();
  });

  it("shows no description when description is null", () => {
    render(<RepoCard repo={{ ...mockRepo, description: null }} />);
    expect(
      screen.queryByText("The library for web and native user interfaces.")
    ).not.toBeInTheDocument();
  });
});
