/**
 * Future expansion module: Career Roadmaps
 *
 * Follow the standard Plantrix server module architecture when implementing:
 * - roadmap.interface.ts   (repository contract & domain types)
 * - roadmap.schema.ts      (Zod DTO validation schemas)
 * - roadmap.mapper.ts      (Prisma -> response DTO mappers)
 * - roadmap.response.ts    (response DTO types)
 * - roadmap.repository.ts  (Prisma queries using `@/server/lib/prisma`)
 * - roadmap.service.ts     (business logic & ownership guards)
 * - roadmap.container.ts   (singleton dependency wiring)
 *
 * Expose endpoints via `src/app/api/v1/roadmaps/[...]/route.ts` wrapped with `withApiHandler`.
 */
export interface CareerRoadmapsModulePlaceholder {
  readonly domain: "career-roadmaps";
  readonly status: "planned";
}
