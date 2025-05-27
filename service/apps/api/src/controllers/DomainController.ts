import { Request, Response } from "express";
import { prisma, TaskType, TaskStatus } from "@seo-analyzer/prisma";
import { seoQueue, reviewQueue } from "@seo-analyzer/queue/src/queues";
import { logger } from "@seo-analyzer/logging";

export class DomainController {
  async create(req: Request, res: Response) {
    try {
      const { url, projectId } = req.body;
      const domain = await prisma.domain.create({
        data: { url, projectId },
      });
      res.status(201).json({
        success: true,
        message: "Domain created successfully",
        data: domain,
      });
    } catch (error) {
      logger.error("Error creating domain:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create domain",
        data: null,
      });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const domains = await prisma.domain.findMany({
        include: { tasks: true, seoReports: true },
      });
      res.json({
        success: true,
        message: "Domains retrieved successfully",
        data: domains,
      });
    } catch (error) {
      logger.error("Error listing domains:", error);
      res.status(500).json({
        success: false,
        message: "Failed to list domains",
        data: null,
      });
    }
  }

  async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const domain = await prisma.domain.findUnique({
        where: { id },
        include: { tasks: true, seoReports: true },
      });
      if (!domain) {
        return res.status(404).json({
          success: false,
          message: "Domain not found",
          data: null,
        });
      }
      res.json({
        success: true,
        message: "Domain retrieved successfully",
        data: domain,
      });
    } catch (error) {
      logger.error("Error getting domain:", error);
      res.status(500).json({
        success: false,
        message: "Failed to get domain",
        data: null,
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { url } = req.body;
      const domain = await prisma.domain.update({
        where: { id },
        data: { url },
      });
      res.json({
        success: true,
        message: "Domain updated successfully",
        data: domain,
      });
    } catch (error) {
      logger.error("Error updating domain:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update domain",
        data: null,
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.domain.delete({ where: { id } });
      res.status(204).json({
        success: true,
        message: "Domain deleted successfully",
        data: null,
      });
    } catch (error) {
      logger.error("Error deleting domain:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete domain",
        data: null,
      });
    }
  }

  async analyze(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const domain = await prisma.domain.findUnique({ where: { id } });

      if (!domain) {
        return res.status(404).json({
          success: false,
          message: "Domain not found",
          data: null,
        });
      }

      const seoTask = await prisma.task.create({
        data: {
          type: TaskType.SEO_SCRAPE,
          status: TaskStatus.PENDING,
          domainId: id,
          payload: { url: domain.url },
        },
      });

      const reviewTask = await prisma.task.create({
        data: {
          type: TaskType.REVIEW_SCRAPE,
          status: TaskStatus.PENDING,
          domainId: id,
          payload: {
            url: domain.url,
            sources: ["TRUSTPILOT", "GOOGLE"],
          },
        },
      });

      await seoQueue.add("analyze", {
        taskId: seoTask.id,
        domainId: id,
        url: domain.url,
      });

      await reviewQueue.add("aggregate", {
        taskId: reviewTask.id,
        domainId: id,
        url: domain.url,
        sources: ["TRUSTPILOT", "GOOGLE"],
      });

      res.json({
        success: true,
        message: "Analysis started successfully",
        data: { tasks: [seoTask, reviewTask] },
      });
    } catch (error) {
      logger.error("Error starting analysis:", error);
      res.status(500).json({
        success: false,
        message: "Failed to start analysis",
        data: null,
      });
    }
  }
}
