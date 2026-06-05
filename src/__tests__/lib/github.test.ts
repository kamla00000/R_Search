import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchRepositories, getRepository, GitHubApiError } from "@/lib/github";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function makeResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  };
}

beforeEach(() => {
  mockFetch.mockReset();
});

describe("searchRepositories", () => {
  it("calls the correct GitHub search URL", async () => {
    mockFetch.mockResolvedValue(
      makeResponse({ total_count: 1, incomplete_results: false, items: [] })
    );

    await searchRepositories("react", 1, 30);

    const [url] = mockFetch.mock.calls[0] as [string, unknown];
    expect(url).toContain("https://api.github.com/search/repositories");
    expect(url).toContain("q=react");
    expect(url).toContain("page=1");
    expect(url).toContain("per_page=30");
  });

  it("returns parsed search response", async () => {
    const mockData = {
      total_count: 100,
      incomplete_results: false,
      items: [{ id: 1, name: "react" }],
    };
    mockFetch.mockResolvedValue(makeResponse(mockData));

    const result = await searchRepositories("react");

    expect(result.total_count).toBe(100);
    expect(result.items).toHaveLength(1);
  });

  it("throws GitHubApiError on 403 response", async () => {
    mockFetch.mockResolvedValue(
      makeResponse({ message: "API rate limit exceeded" }, 403)
    );

    await expect(searchRepositories("react")).rejects.toThrow(GitHubApiError);
    await expect(searchRepositories("react")).rejects.toMatchObject({
      status: 403,
    });
  });

  it("throws GitHubApiError on 422 response", async () => {
    mockFetch.mockResolvedValue(
      makeResponse({ message: "Validation Failed" }, 422)
    );

    await expect(searchRepositories("")).rejects.toThrow(GitHubApiError);
  });
});

describe("getRepository", () => {
  it("calls the correct GitHub repo URL", async () => {
    mockFetch.mockResolvedValue(makeResponse({ id: 1, name: "react" }));

    await getRepository("facebook", "react");

    const [url] = mockFetch.mock.calls[0] as [string, unknown];
    expect(url).toBe("https://api.github.com/repos/facebook/react");
  });

  it("returns parsed repository", async () => {
    const mockRepo = { id: 1, name: "react", full_name: "facebook/react" };
    mockFetch.mockResolvedValue(makeResponse(mockRepo));

    const result = await getRepository("facebook", "react");

    expect(result.name).toBe("react");
    expect(result.full_name).toBe("facebook/react");
  });

  it("throws GitHubApiError on 404 response", async () => {
    mockFetch.mockResolvedValue(
      makeResponse({ message: "Not Found" }, 404)
    );

    await expect(getRepository("unknown", "repo")).rejects.toThrow(GitHubApiError);
    await expect(getRepository("unknown", "repo")).rejects.toMatchObject({
      status: 404,
    });
  });

  it("URL-encodes owner and name", async () => {
    mockFetch.mockResolvedValue(makeResponse({ id: 1 }));

    await getRepository("org/sub", "my repo");

    const [url] = mockFetch.mock.calls[0] as [string, unknown];
    expect(url).toContain("org%2Fsub");
    expect(url).toContain("my%20repo");
  });
});
