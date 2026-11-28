from fastapi import APIRouter, Depends
from sqlmodel.ext.asyncio.session import AsyncSession

from todo.core.auth import CurrentUser
from todo.core.db import get_session
from todo.modules.tasks.repository import TaskRepository
from todo.modules.tasks.schemas import TaskCreate, TaskRead, TaskUpdate
from todo.modules.tasks.service import TaskService

router = APIRouter()


def _service(session: AsyncSession) -> TaskService:
    return TaskService(TaskRepository(session))


@router.post("/tasks", response_model=TaskRead)
async def create_task(
    data: TaskCreate,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> TaskRead:
    return TaskRead.model_validate(await _service(session).create(user, data))


@router.get("/tasks", response_model=list[TaskRead])
async def list_tasks(
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> list[TaskRead]:
    return [TaskRead.model_validate(t) for t in await _service(session).list_tasks(user)]


@router.get("/tasks/{task_id}", response_model=TaskRead)
async def get_task(
    task_id: int,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> TaskRead:
    return TaskRead.model_validate(await _service(session).get(user, task_id))


@router.patch("/tasks/{task_id}", response_model=TaskRead)
async def update_task(
    task_id: int,
    data: TaskUpdate,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> TaskRead:
    return TaskRead.model_validate(await _service(session).update(user, task_id, data))


@router.delete("/tasks/{task_id}", status_code=204)
async def delete_task(
    task_id: int,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> None:
    await _service(session).delete(user, task_id)
