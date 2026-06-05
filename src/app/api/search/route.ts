import { NextRequest, NextResponse } from "next/server";
import { searchRepositories, GitHubApiError } from "@/lib/github";
import type { Repository } from "@/types/github";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q       = sp.get("q")?.trim() ?? "";
  const page    = Math.max(1, parseInt(sp.get("page")     ?? "1",  10));
  const perPage = Math.min(100, Math.max(1, parseInt(sp.get("per_page") ?? "50", 10)));
  const sort    = sp.get("sort")  ?? "";
  const order   = (sp.get("order") ?? "desc") as "asc" | "desc";
  const effectiveSort = sort || "stars";
  const targets = new Set((sp.get("target") ?? "repo").split(",").filter(Boolean));
  const lang    = sp.get("lang")  ?? "";

  if (!q) {
    return NextResponse.json({ total_count: 0, incomplete_results: false, items: [] });
  }

  const op = sp.get("op") ?? "or";

  const hasQualifier = /\b(topic|user|org|language|in|is|archived|mirror|fork|stars|forks|size|created|pushed|license|repo):/i.test(q);
  const langSuffix = lang ? ` language:${lang}` : "";

  // 手動修飾子の場合はそのまま単一クエリ
  if (hasQualifier) {
    try {
      const data = await searchRepositories(
        q + langSuffix, page, perPage, effectiveSort, order
      );
      return NextResponse.json(data);
    } catch (err) {
      const status = err instanceof GitHubApiError ? err.status : 500;
      const message = err instanceof Error ? err.message : "Unknown error";
      return NextResponse.json({ error: message }, { status });
    }
  }

  // ターゲットごとのクエリを並列実行（OR検索）
  const words = q.split(/\s+/).filter(Boolean);
  const isOrMode = op === "or" && words.length > 1;

  const queryMap: Record<string, string> = isOrMode
    ? {
        repo:   words.join(" OR ") + ` in:name${langSuffix}`,
        author: words.map((w) => `user:${w}`).join(" OR ") + langSuffix,
        topic:  words.map((w) => `topic:${w}`).join(" OR ") + langSuffix,
      }
    : {
        repo:   `${q} in:name${langSuffix}`,
        author: `user:${q}${langSuffix}`,
        topic:  `topic:${q}${langSuffix}`,
      };

  const activeQueries = Array.from(targets)
    .filter((t) => queryMap[t])
    .map((t) => searchRepositories(queryMap[t], page, perPage, effectiveSort, order));

  const settled = await Promise.allSettled(activeQueries);

  // マージ・重複除去
  const seen = new Set<number>();
  const items: Repository[] = [];
  let totalCount = 0;

  for (const result of settled) {
    if (result.status === "fulfilled") {
      totalCount += result.value.total_count;
      for (const item of result.value.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          items.push(item);
        }
      }
    }
  }

  // マージ結果を常にソート（デフォルトはstar降順）
  const fieldMap: Record<string, keyof Repository> = {
    stars:               "stargazers_count",
    forks:               "forks_count",
    "help-wanted-issues":"open_issues_count",
  };
  const field = fieldMap[effectiveSort];
  if (field) {
    items.sort((a, b) => {
      const av = a[field] as number;
      const bv = b[field] as number;
      return order === "desc" ? bv - av : av - bv;
    });
  }

  // エラーが全て失敗した場合
  if (settled.every((r) => r.status === "rejected")) {
    const first = settled[0] as PromiseRejectedResult;
    const status = first.reason instanceof GitHubApiError ? first.reason.status : 500;
    return NextResponse.json({ error: first.reason?.message ?? "Unknown error" }, { status });
  }

  return NextResponse.json({ total_count: totalCount, incomplete_results: false, items });
}
