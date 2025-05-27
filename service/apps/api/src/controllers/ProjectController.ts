import { Request, Response } from "express";
import { prisma } from "@seo-analyzer/prisma";
import { logger } from "@seo-analyzer/logging";

export class ProjectController {
  async create(req: Request, res: Response) {
    try {
      const { name, description, userId } = req.body;
      const project = await prisma.project.create({
        data: { name, description, userId },
      });
      res.status(201).json({
        success: true,
        message: "Project created successfully",
        data: project,
      });
    } catch (error) {
      logger.error("Error creating project:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create project",
        data: null,
      });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const projects = await prisma.project.findMany({
        include: { domains: true },
      });
      res.json({
        success: true,
        message: "Projects retrieved successfully",
        data: projects,
      });
    } catch (error) {
      logger.error("Error listing projects:", error);
      res.status(500).json({
        success: false,
        message: "Failed to list projects",
        data: null,
      });
    }
  }

  async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const project = await prisma.project.findUnique({
        where: { id },
        include: { domains: true },
      });
      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
          data: null,
        });
      }
      res.json({
        success: true,
        message: "Project retrieved successfully",
        data: project,
      });
    } catch (error) {
      logger.error("Error getting project:", error);
      res.status(500).json({
        success: false,
        message: "Failed to get project",
        data: null,
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, description } = req.body;
      const project = await prisma.project.update({
        where: { id },
        data: { name, description },
      });
      res.json({
        success: true,
        message: "Project updated successfully",
        data: project,
      });
    } catch (error) {
      logger.error("Error updating project:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update project",
        data: null,
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.project.delete({ where: { id } });
      res.status(204).json({
        success: true,
        message: "Project deleted successfully",
        data: null,
      });
    } catch (error) {
      logger.error("Error deleting project:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete project",
        data: null,
      });
    }
  }
}
