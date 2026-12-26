import { ActionRepository } from "../action/action.repository";
import { TaskRepository } from "./task.repository";
import { TaskService } from "./task.service";

const taskRepository = new TaskRepository();
const actionRepository = new ActionRepository();
const taskService = new TaskService(taskRepository, actionRepository);

export { taskService };
