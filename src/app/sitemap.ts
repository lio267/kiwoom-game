import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://lioview.co.kr",
      lastModified: new Date(),
    },
    {
      url: "https://lioview.co.kr/stocks",
      lastModified: new Date(),
    },
    {
      url: "https://lioview.co.kr/compare",
      lastModified: new Date(),
    },
    {
      url: "https://lioview.co.kr/ai-insights",
      lastModified: new Date(),
    },
    {
      url: "https://lioview.co.kr/stock-guide",
      lastModified: new Date(),
    },
  ];
}
