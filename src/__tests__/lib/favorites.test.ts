import { describe, it, expect, beforeEach } from "vitest";
import {
  getFavorites,
  saveFavorites,
  addFavorite,
  removeFavorite,
  isFavorited,
  FAVORITES_KEY,
} from "@/lib/favorites";
import type { Repository } from "@/types/github";

function makeRepo(id: number): Repository {
  return {
    id,
    name: `repo-${id}`,
    full_name: `owner/repo-${id}`,
    owner: {
      id: 1,
      login: "owner",
      avatar_url: "https://example.com/avatar.png",
      html_url: "https://github.com/owner",
      type: "User",
    },
    description: null,
    html_url: `https://github.com/owner/repo-${id}`,
    language: "TypeScript",
    stargazers_count: 0,
    watchers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    topics: [],
    visibility: "public",
    default_branch: "main",
    updated_at: "2024-01-01T00:00:00Z",
    created_at: "2024-01-01T00:00:00Z",
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe("getFavorites", () => {
  it("returns empty array when nothing is stored", () => {
    expect(getFavorites()).toEqual([]);
  });

  it("returns parsed favorites from localStorage", () => {
    const repo = makeRepo(1);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([repo]));
    expect(getFavorites()).toHaveLength(1);
    expect(getFavorites()[0].id).toBe(1);
  });

  it("returns empty array when stored value is invalid JSON", () => {
    localStorage.setItem(FAVORITES_KEY, "not-json");
    expect(getFavorites()).toEqual([]);
  });
});

describe("saveFavorites", () => {
  it("persists favorites to localStorage", () => {
    const repos = [makeRepo(1), makeRepo(2)];
    saveFavorites(repos);
    const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY)!);
    expect(stored).toHaveLength(2);
  });
});

describe("addFavorite", () => {
  it("adds a new repo to favorites", () => {
    const repo = makeRepo(1);
    const result = addFavorite(repo);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it("does not add a duplicate repo", () => {
    const repo = makeRepo(1);
    addFavorite(repo);
    const result = addFavorite(repo);
    expect(result).toHaveLength(1);
  });

  it("persists to localStorage", () => {
    addFavorite(makeRepo(1));
    expect(localStorage.getItem(FAVORITES_KEY)).not.toBeNull();
  });
});

describe("removeFavorite", () => {
  it("removes repo by id", () => {
    addFavorite(makeRepo(1));
    addFavorite(makeRepo(2));
    const result = removeFavorite(1);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it("returns current list if id not found", () => {
    addFavorite(makeRepo(1));
    const result = removeFavorite(999);
    expect(result).toHaveLength(1);
  });
});

describe("isFavorited", () => {
  it("returns true when repo is in favorites", () => {
    addFavorite(makeRepo(1));
    expect(isFavorited(1)).toBe(true);
  });

  it("returns false when repo is not in favorites", () => {
    expect(isFavorited(99)).toBe(false);
  });
});
