import data from "@/data/portfolio.json";
import { chapterIds, type Portfolio } from "@/types/portfolio";

/** Fails the build early if the content file is missing anything the page needs. */
export const assertPortfolio = (value: unknown): Portfolio => {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid portfolio data");
  }
  const portfolio = value as Partial<Portfolio>;
  const story = portfolio.story;
  const ids = story?.chapters?.map((chapter) => chapter.id) ?? [];
  if (
    !portfolio.meta?.title ||
    !portfolio.meta.description ||
    !portfolio.meta.socialImageAlt ||
    !portfolio.identity?.name ||
    !portfolio.technologies?.length ||
    !story?.intro?.scrollCue ||
    ids.join() !== chapterIds.join() ||
    !story.sideProject?.title ||
    !story.tool?.title ||
    !story.stack?.groups?.length ||
    !story.contact?.links?.length
  ) {
    throw new Error("Incomplete portfolio data");
  }
  return portfolio as Portfolio;
};

export const portfolio: Portfolio = assertPortfolio(data);
