import type { Repository, SearchResponse } from "@/types/github";

const GITHUB_API_BASE = "https://api.github.com";

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export class GitHubApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

export async function searchRepositories(
  query: string,
  page = 1,
  perPage = 30,
  sort?: string,
  order: "asc" | "desc" = "desc"
): Promise<SearchResponse> {
  const url = new URL(`${GITHUB_API_BASE}/search/repositories`);
  url.searchParams.set("q", query);
  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));
  if (sort) {
    url.searchParams.set("sort", sort);
    url.searchParams.set("order", order);
  }

  const response = await fetch(url.toString(), {
    headers: buildHeaders(),
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new GitHubApiError(
      response.status,
      body.message ?? `GitHub API error: ${response.status}`
    );
  }

  return response.json() as Promise<SearchResponse>;
}

export async function getRepository(
  owner: string,
  name: string
): Promise<Repository> {
  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

  const response = await fetch(url, {
    headers: buildHeaders(),
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new GitHubApiError(
      response.status,
      body.message ?? `GitHub API error: ${response.status}`
    );
  }

  return response.json() as Promise<Repository>;
}

export async function getOwnerRepos(
  login: string,
  ownerType: string,
  perPage = 15
): Promise<Repository[]> {
  const base = ownerType === "Organization" ? "orgs" : "users";
  const url = new URL(
    `${GITHUB_API_BASE}/${base}/${encodeURIComponent(login)}/repos`
  );
  url.searchParams.set("sort", "updated");
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("type", "public");

  const response = await fetch(url.toString(), {
    headers: buildHeaders(),
    cache: "no-store",
  });

  if (!response.ok) return [];
  return response.json() as Promise<Repository[]>;
}
