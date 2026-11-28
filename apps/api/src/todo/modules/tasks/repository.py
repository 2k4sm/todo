from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from todo.modules.tasks.models import Task


class TaskRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, task: Task) -> Task:
        self.session.add(task)
        await self.session.commit()
        await self.session.refresh(task)
        return task

    async def list_for_user(self, user_id: str) -> list[Task]:
        res = await self.session.exec(select(Task).where(Task.user_id == user_id))
        return list(res.all())

    async def get(self, task_id: int) -> Task | None:
        return await self.session.get(Task, task_id)

    async def update(self, task: Task) -> Task:
        self.session.add(task)
        await self.session.commit()
        await self.session.refresh(task)
        return task

    async def delete(self, task: Task) -> None:
        await self.session.delete(task)
        await self.session.commit()
