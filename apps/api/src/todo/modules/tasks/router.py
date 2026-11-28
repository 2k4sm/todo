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
    return await _service(session).create(user, data)  # type: ignore[return-value]


@router.get("/tasks", response_model=list[TaskRead])
async def list_tasks(
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> list[TaskRead]:
    return await _service(session).list(user)  # type: ignore[return-value]


@router.get("/tasks/{task_id}", response_model=TaskRead)
async def get_task(
    task_id: int,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> TaskRead:
    return await _service(session).get(user, task_id)  # type: ignore[return-value]


@router.patch("/tasks/{task_id}", response_model=TaskRead)
async def update_task(
    task_id: int,
    data: TaskUpdate,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> TaskRead:
    return await _service(session).update(user, task_id, data)  # type: ignore[return-value]


@router.delete("/tasks/{task_id}", status_code=204)
async def delete_task(
    task_id: int,
    user: CurrentUser,
    session: AsyncSession = Depends(get_session),  # noqa: B008
) -> None:
    await _service(session).delete(user, task_id)
