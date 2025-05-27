import puppeteer from "puppeteer";
import { logger } from "@seo-analyzer/logging";

interface GoogleReview {
  id: string;
  rating: number;
  title: string;
  content: string;
  author: string;
  date: Date;
  additionalData: Record<string, any>;
}

export async function scrapeGoogleReviews(
  url: string,
): Promise<GoogleReview[]> {
  const browser = await puppeteer.launch({
    headless: "shell",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    );

    const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(url)}`;
    await page.goto(searchUrl, { waitUntil: "networkidle0", timeout: 30000 });

    await page.waitForSelector("[data-review-id]", { timeout: 5000 });

    const reviews = await page.evaluate(() => {
      const reviewElements = document.querySelectorAll("[data-review-id]");
      return Array.from(reviewElements).map((element) => {
        const id = element.getAttribute("data-review-id") || "";
        const rating = parseFloat(
          element.querySelector(".rating")?.textContent || "0",
        );
        const content =
          element.querySelector(".review-content")?.textContent || "";
        const author = element.querySelector(".author-name")?.textContent || "";
        const dateStr =
          element.querySelector(".review-date")?.textContent || "";

        return {
          id,
          rating,
          title: "",
          content,
          author,
          date: new Date(dateStr),
          additionalData: {
            likes: parseInt(
              element.querySelector(".likes-count")?.textContent || "0",
            ),
            responseFromOwner:
              element.querySelector(".owner-response")?.textContent,
          },
        };
      });
    });

    return reviews;
  } catch (error) {
    logger.error("Error scraping Google reviews:", error);
    return [];
  } finally {
    await browser.close();
  }
}
