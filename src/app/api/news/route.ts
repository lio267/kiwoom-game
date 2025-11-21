import { NextResponse } from "next/server";
import { stripHtmlTags } from "@/lib/utils";

const NAVER_NEWS_URL = "https://openapi.naver.com/v1/search/news.json";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();

  if (!query) {
    return NextResponse.json(
      { error: "검색어가 필요합니다." },
      { status: 400 }
    );
  }

  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "네이버 API 환경 변수가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const url =
    `${NAVER_NEWS_URL}?query=${encodeURIComponent(query)}` +
    `&display=20&sort=date`;

  try {
    const response = await fetch(url, {
      headers: {
        "X-Naver-Client-Id": clientId,
        "X-Naver-Client-Secret": clientSecret,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await response.text();
      return NextResponse.json(
        { error: "네이버 뉴스 API 호출에 실패했습니다.", message },
        { status: response.status }
      );
    }

    const payload = (await response.json()) as {
      items?: Array<{
        title?: string;
        description?: string;
        originallink?: string;
        link?: string;
        pubDate?: string;
      }>;
    };

    const items = payload.items ?? [];
    const transformed = items.map((item, index) => ({
      id: index,
      title: stripHtmlTags(item.title ?? ""),
      summary: stripHtmlTags(item.description ?? ""),
      url: item.originallink || item.link || "#",
      source: (() => {
        try {
          return new URL(item.originallink || item.link || "https://news.naver.com").hostname;
        } catch {
          return "news.naver.com";
        }
      })(),
      publishedAt: item.pubDate
        ? new Date(item.pubDate).toISOString()
        : new Date().toISOString(),
      category: "news" as const,
    }));

    return NextResponse.json({ data: transformed });
  } catch (error) {
    return NextResponse.json(
      {
        error: "네이버 뉴스 조회 중 오류가 발생했습니다.",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
