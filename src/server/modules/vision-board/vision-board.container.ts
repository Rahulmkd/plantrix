import { VisionBoardRepository } from "./vision-board.repository";
import { VisionBoardService } from "./vision-board.service";

const visionBoardRepository = new VisionBoardRepository();
const visionBoardService = new VisionBoardService(visionBoardRepository);

export { visionBoardService };
