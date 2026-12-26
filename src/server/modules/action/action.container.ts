import { ActionRepository } from "./action.repository";
import { ActionService } from "./action.service";

const actionRepository = new ActionRepository();
const actionService = new ActionService(actionRepository);

export { actionService };
