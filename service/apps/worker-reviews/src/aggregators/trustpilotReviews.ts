import puppeteer from "puppeteer";
import { logger } from "@seo-analyzer/logging";

interface TrustpilotReview {
  id: string;
  rating: number;
  title: string;
  content: string;
  author: string;
  date: Date;
  additionalData: Record<string, any>;
}

export async function scrapeTrustpilotReviews(
  url: string,
): Promise<TrustpilotReview[]> {
  const browser = await puppeteer.launch({
    headless: "shell",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    );

    const searchUrl = `https://www.trustpilot.com/review/${new URL(url).hostname}`;
    await page.goto(searchUrl, { waitUntil: "networkidle0", timeout: 30000 });

    const reviews = await page.evaluate(() => {
      const reviewElements = document.querySelectorAll(
        "[data-service-review-id]",
      );
      return Array.from(reviewElements).map((element) => {
        const id = element.getAttribute("data-service-review-id") || "";
        const rating = parseFloat(
          element.querySelector("[data-rating]")?.getAttribute("data-rating") ||
            "0",
        );
        const title = element.querySelector(".review-title")?.textContent || "";
        const content =
          element.querySelector(".review-content")?.textContent || "";
        const author =
          element.querySelector(".consumer-name")?.textContent || "";
        const dateStr =
          element.querySelector(".review-date")?.getAttribute("datetime") || "";

        return {
          id,
          rating,
          title,
          content,
          author,
          date: new Date(dateStr),
          additionalData: {
            location: element.querySelector(".consumer-location")?.textContent,
            verifiedPurchase:
              element.querySelector(".verified-purchase") !== null,
          },
        };
      });
    });

    return reviews;
  } catch (error) {
    logger.error("Error scraping Trustpilot reviews:", error);
    return [];
  } finally {
    await browser.close();
  }
}
