from todo.core.auth import User
from todo.core.errors import NotFoundError, PermissionDeniedError
from todo.modules.tasks.models import Task
from todo.modules.tasks.repository import TaskRepository
from todo.modules.tasks.schemas import TaskCreate, TaskUpdate


class TaskService:
    def __init__(self, repo: TaskRepository) -> None:
        self.repo = repo

    async def create(self, user: User, data: TaskCreate) -> Task:
        task = Task(user_id=user.id, **data.model_dump())
        return await self.repo.create(task)

    async def list_tasks(self, user: User) -> list[Task]:
        return await self.repo.list_for_user(user.id)

    async def get(self, user: User, task_id: int) -> Task:
        task = await self.repo.get(task_id)
        if task is None:
            raise NotFoundError("task not found")
        if task.user_id != user.id:
            raise PermissionDeniedError("forbidden")
        return task

    async def update(self, user: User, task_id: int, data: TaskUpdate) -> Task:
        task = await self.get(user, task_id)
        for k, v in data.model_dump(exclude_unset=True).items():
            setattr(task, k, v)
        return await self.repo.update(task)

    async def delete(self, user: User, task_id: int) -> None:
        task = await self.get(user, task_id)
        await self.repo.delete(task)
