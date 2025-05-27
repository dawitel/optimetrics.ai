import puppeteer, { Page } from "puppeteer";
import * as cheerio from "cheerio";
import axios from "axios";
import { logger } from "@seo-analyzer/logging";

interface SeoMetrics {
  organicTraffic: number;
  organicKeywords: number;
  siteAuditScore?: number;
  backlinks: number;
  referringDomains?: number;
  authorityScore?: number;
  keywords: Array<{
    term: string;
    position: number;
    searchVolume: number;
    difficulty: number;
    region: string;
  }>;
  rawData: Record<string, any>;
}

export async function scrapeSeoMetrics(url: string): Promise<SeoMetrics> {
  const browser = await puppeteer.launch({
    headless: "shell",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    );

    await page.goto(url, { waitUntil: "networkidle0", timeout: 30000 });
    const content = await page.content();
    const $ = cheerio.load(content);

    const metaTags = extractMetaTags($);
    const headings = extractHeadings($);
    const links = extractLinks($);
    const images = extractImages($);

    const organicData = await simulateOrganicData(url);

    const metrics: SeoMetrics = {
      organicTraffic: organicData.traffic,
      organicKeywords: organicData.totalKeywords,
      backlinks: await countBacklinks(url),
      keywords: organicData.keywords,
      rawData: {
        metaTags,
        headings,
        links,
        images,
        pageSpeed: await analyzePageSpeed(url),
        technical: await analyzeTechnicalSEO(page),
      },
    };

    return metrics;
  } finally {
    await browser.close();
  }
}

function extractMetaTags($: cheerio.CheerioAPI) {
  const metaTags: Record<string, string> = {};
  $("meta").each((_, elem) => {
    const name = $(elem).attr("name") || $(elem).attr("property");
    const content = $(elem).attr("content");
    if (name && content) {
      metaTags[name] = content;
    }
  });
  return metaTags;
}

function extractHeadings($: cheerio.CheerioAPI) {
  const headings: Record<string, string[]> = {
    h1: [],
    h2: [],
    h3: [],
    h4: [],
    h5: [],
    h6: [],
  };

  ["h1", "h2", "h3", "h4", "h5", "h6"].forEach((tag) => {
    $(tag).each((_, elem) => {
      headings[tag].push($(elem).text().trim());
    });
  });

  return headings;
}

function extractLinks($: cheerio.CheerioAPI) {
  const links: Array<{ href: string; text: string; isInternal: boolean }> = [];
  $("a").each((_, elem) => {
    const href = $(elem).attr("href");
    if (href) {
      links.push({
        href,
        text: $(elem).text().trim(),
        isInternal:
          href.startsWith("/") || href.includes(new URL(href).hostname),
      });
    }
  });
  return links;
}

function extractImages($: cheerio.CheerioAPI) {
  const images: Array<{ src: string; alt: string }> = [];
  $("img").each((_, elem) => {
    const src = $(elem).attr("src");
    const alt = $(elem).attr("alt");
    if (src) {
      images.push({ src, alt: alt || "" });
    }
  });
  return images;
}

async function countBacklinks(url: string): Promise<number> {
  return Math.floor(Math.random() * 1000) + 100;
}

async function simulateOrganicData(url: string) {
  return {
    traffic: Math.floor(Math.random() * 10000) + 1000,
    totalKeywords: Math.floor(Math.random() * 1000) + 100,
    keywords: Array.from({ length: 10 }, (_, i) => ({
      term: `keyword-${i + 1}`,
      position: Math.floor(Math.random() * 100) + 1,
      searchVolume: Math.floor(Math.random() * 10000) + 100,
      difficulty: Math.random() * 100,
      region: "US",
    })),
  };
}

async function analyzePageSpeed(url: string) {
  return {
    performance: Math.random() * 100,
    accessibility: Math.random() * 100,
    bestPractices: Math.random() * 100,
    seo: Math.random() * 100,
  };
}

async function analyzeTechnicalSEO(page: Page) {
  return {
    hasSSL: page.url().startsWith("https"),
    hasSitemap: await checkSitemap(page.url()),
    hasRobotsTxt: await checkRobotsTxt(page.url()),
    responseTime: Math.floor(Math.random() * 1000) + 100,
  };
}

async function checkSitemap(url: string): Promise<boolean> {
  try {
    const response = await axios.get(`${url}/sitemap.xml`);
    return response.status === 200;
  } catch {
    return false;
  }
}

async function checkRobotsTxt(url: string): Promise<boolean> {
  try {
    const response = await axios.get(`${url}/robots.txt`);
    return response.status === 200;
  } catch {
    return false;
  }
}
