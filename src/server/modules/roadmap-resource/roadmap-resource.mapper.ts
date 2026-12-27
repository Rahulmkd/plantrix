import { RoadmapResource } from "@prisma/client";
import { RoadmapResourceResponseDTO } from "./roadmap-resource.response";

export const toRoadmapResourceResponse = (
  resource: RoadmapResource,
): RoadmapResourceResponseDTO => ({
  id: resource.id,
  userId: resource.userId,
  title: resource.title,
  url: resource.url,
  createdAt: resource.createdAt,
  updatedAt: resource.updatedAt,
});

export const toRoadmapResourceListResponse = (
  resources: RoadmapResource[],
): RoadmapResourceResponseDTO[] => resources.map(toRoadmapResourceResponse);
