import { RoadmapResource } from "@prisma/client";

export interface IRoadmapResourceRepository {
  createResource(data: {
    userId: string;
    title: string;
    url: string;
  }): Promise<RoadmapResource>;
  getResourcesByUserId(userId: string): Promise<RoadmapResource[]>;
  getResourceById(resourceId: string): Promise<RoadmapResource | null>;
  updateResource(
    resourceId: string,
    data: Partial<{
      title: string;
      url: string;
    }>,
  ): Promise<RoadmapResource>;
  deleteResource(resourceId: string): Promise<void>;
}
