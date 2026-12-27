export interface IRoadmapResource {
  id: string;
  userId: string;
  title: string;
  url: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoadmapResourcePayload {
  title: string;
  url: string;
}

export interface UpdateRoadmapResourcePayload {
  title?: string;
  url?: string;
}
