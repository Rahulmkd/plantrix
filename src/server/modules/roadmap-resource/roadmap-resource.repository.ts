import { prisma } from "@/server/lib/prisma";
import { IRoadmapResourceRepository } from "./roadmap-resource.interface";

export class RoadmapResourceRepository implements IRoadmapResourceRepository {
  async createResource(data: { userId: string; title: string; url: string }) {
    return prisma.roadmapResource.create({ data });
  }

  async getResourcesByUserId(userId: string) {
    return prisma.roadmapResource.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async getResourceById(resourceId: string) {
    return prisma.roadmapResource.findUnique({
      where: { id: resourceId },
    });
  }

  async updateResource(
    resourceId: string,
    data: Partial<{ title: string; url: string }>,
  ) {
    return prisma.roadmapResource.update({
      where: { id: resourceId },
      data,
    });
  }

  async deleteResource(resourceId: string) {
    await prisma.roadmapResource.delete({
      where: { id: resourceId },
    });
  }
}
