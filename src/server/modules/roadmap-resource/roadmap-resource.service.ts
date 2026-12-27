import { RoadmapResource } from "@prisma/client";
import { AppError } from "@/server/utils/api-error";
import { IRoadmapResourceRepository } from "./roadmap-resource.interface";
import {
  toRoadmapResourceListResponse,
  toRoadmapResourceResponse,
} from "./roadmap-resource.mapper";
import {
  CreateRoadmapResourceDTO,
  UpdateRoadmapResourceDTO,
} from "./roadmap-resource.schema";

export class RoadmapResourceService {
  constructor(private resourceRepo: IRoadmapResourceRepository) {}

  async createResource(userId: string, data: CreateRoadmapResourceDTO) {
    const resource = await this.resourceRepo.createResource({
      userId,
      title: data.title,
      url: data.url,
    });

    return toRoadmapResourceResponse(resource);
  }

  async getResourcesForUser(userId: string) {
    const resources = await this.resourceRepo.getResourcesByUserId(userId);
    return toRoadmapResourceListResponse(resources);
  }

  async getResourceById(userId: string, resourceId: string) {
    const resource = await this.assertOwnership(userId, resourceId);
    return toRoadmapResourceResponse(resource);
  }

  async updateResource(
    userId: string,
    resourceId: string,
    data: UpdateRoadmapResourceDTO,
  ) {
    await this.assertOwnership(userId, resourceId);

    const payload: Partial<{ title: string; url: string }> = {};
    if (data.title !== undefined) payload.title = data.title;
    if (data.url !== undefined) payload.url = data.url;

    if (Object.keys(payload).length === 0) {
      throw new AppError("Provide at least one field to update", 400);
    }

    const updated = await this.resourceRepo.updateResource(resourceId, payload);
    return toRoadmapResourceResponse(updated);
  }

  async deleteResource(userId: string, resourceId: string) {
    await this.assertOwnership(userId, resourceId);
    await this.resourceRepo.deleteResource(resourceId);
    return true;
  }

  private async assertOwnership(
    userId: string,
    resourceId: string,
  ): Promise<RoadmapResource> {
    const resource = await this.resourceRepo.getResourceById(resourceId);

    if (!resource || resource.userId !== userId) {
      throw new AppError("Roadmap resource not found", 404);
    }

    return resource;
  }
}
