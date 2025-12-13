import { NextResponse } from "next/server";
import { stripHtmlTags } from "@/lib/utils";
import { decodeHtmlEntities } from "@/lib/utils/text";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";
import {
  isValidSearchQuery,
  sanitizeSearchQuery,
  getSafeErrorMessage,
} from "@/lib/security/validation";

const NAVER_NEWS_URL = "https://openapi.naver.com/v1/search/news.json";

export async function GET(request: Request) {
  // Rate Limiting 체크
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(
    `news:${clientIp}`,
    RATE_LIMITS.SEARCH
  );

  if (!rateLimitResult.success) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
      {
        status: 429,
        headers: {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(rateLimitResult.resetAt),
        },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("query")?.trim();

  // 입력값 검증
  if (!rawQuery) {
    return NextResponse.json(
      { error: "검색어가 필요합니다." },
      { status: 400 }
    );
  }

  if (!isValidSearchQuery(rawQuery)) {
    return NextResponse.json(
      { error: "유효하지 않은 검색어입니다." },
      { status: 400 }
    );
  }

  // 검색어 정제 (XSS 방지)
  const query = sanitizeSearchQuery(rawQuery);

  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    // 프로덕션에서는 구체적인 에러 메시지 숨김
    return NextResponse.json(
      { error: "서버 설정 오류입니다." },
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
      // 외부 API 에러 메시지 숨김
      console.error("[news API] Naver API error:", response.status);
      return NextResponse.json(
        { error: "뉴스 조회에 실패했습니다." },
        { status: 502 }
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
      // HTML 태그 제거 후 엔티티 디코딩 (&quot; → " 등)
      title: decodeHtmlEntities(stripHtmlTags(item.title ?? "")),
      summary: decodeHtmlEntities(stripHtmlTags(item.description ?? "")),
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
    // 서버 로그에만 상세 에러 기록
    console.error("[news API] Error:", error);
    return NextResponse.json(
      { error: getSafeErrorMessage(error, "뉴스 조회 중 오류가 발생했습니다.") },
      { status: 500 }
    );
  }
}
