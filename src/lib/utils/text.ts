/**
 * HTML 엔티티 디코딩 유틸리티
 * - 서버/클라이언트 양쪽에서 동작
 * - XSS 안전 (innerHTML 미사용)
 */

/**
 * 일반적인 HTML 엔티티 매핑
 */
const HTML_ENTITIES: Record<string, string> = {
  "&quot;": '"',
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&apos;": "'",
  "&#39;": "'",
  "&#x27;": "'",
  "&nbsp;": " ",
  "&copy;": "©",
  "&reg;": "®",
  "&trade;": "™",
  "&ndash;": "–",
  "&mdash;": "—",
  "&lsquo;": "\u2018", // '
  "&rsquo;": "\u2019", // '
  "&ldquo;": "\u201C", // "
  "&rdquo;": "\u201D", // "
  "&hellip;": "…",
  "&bull;": "•",
  "&middot;": "·",
};

/**
 * 숫자형 HTML 엔티티 (&#NNN; 또는 &#xHHH;) 디코딩
 */
function decodeNumericEntity(entity: string): string {
  const match = entity.match(/^&#(x?)([0-9a-fA-F]+);$/);
  if (!match) return entity;

  const isHex = match[1] === "x";
  const codePoint = parseInt(match[2], isHex ? 16 : 10);

  // 유효한 유니코드 범위 체크
  if (codePoint < 0 || codePoint > 0x10ffff) {
    return entity;
  }

  try {
    return String.fromCodePoint(codePoint);
  } catch {
    return entity;
  }
}

/**
 * HTML 엔티티를 일반 문자로 디코딩
 *
 * @param input - HTML 엔티티가 포함된 문자열
 * @returns 디코딩된 문자열
 *
 * @example
 * decodeHtmlEntities('브로드컴 &quot;AI 돈 안 돼&quot;')
 * // => '브로드컴 "AI 돈 안 돼"'
 *
 * @example
 * decodeHtmlEntities('a &lt;b&gt; &amp; c')
 * // => 'a <b> & c'
 */
export function decodeHtmlEntities(input: string): string {
  if (!input || typeof input !== "string") {
    return input ?? "";
  }

  // 1단계: 명명된 엔티티 치환 (&quot; &amp; 등)
  let result = input;
  for (const [entity, char] of Object.entries(HTML_ENTITIES)) {
    result = result.split(entity).join(char);
  }

  // 2단계: 숫자형 엔티티 치환 (&#NNN; &#xHHH;)
  result = result.replace(/&#x?[0-9a-fA-F]+;/g, decodeNumericEntity);

  return result;
}

/**
 * 배열의 모든 문자열에 HTML 엔티티 디코딩 적용
 */
export function decodeHtmlEntitiesInArray(items: string[]): string[] {
  return items.map(decodeHtmlEntities);
}

/**
 * 객체의 특정 필드들에 HTML 엔티티 디코딩 적용
 */
export function decodeHtmlEntitiesInObject<T extends Record<string, unknown>>(
  obj: T,
  fields: (keyof T)[]
): T {
  const result = { ...obj };
  for (const field of fields) {
    const value = result[field];
    if (typeof value === "string") {
      (result[field] as string) = decodeHtmlEntities(value);
    }
  }
  return result;
}
