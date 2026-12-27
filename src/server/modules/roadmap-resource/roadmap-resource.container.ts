import { RoadmapResourceRepository } from "./roadmap-resource.repository";
import { RoadmapResourceService } from "./roadmap-resource.service";

const roadmapResourceRepository = new RoadmapResourceRepository();
const roadmapResourceService = new RoadmapResourceService(
  roadmapResourceRepository,
);

export { roadmapResourceService };
