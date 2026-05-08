# routers/tasks.py — Handles all /tasks/ endpoints

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from dependencies import get_current_user, require_manager_or_admin
import models, schemas

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("/", response_model=schemas.TaskOut)
def create_task(
    task_data: schemas.TaskCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_manager_or_admin)   # employees cannot create tasks
):
    """Create a new task — Manager and Admin only"""

    # If assigning to someone, verify that user exists
    if task_data.assigned_to_id:
        assignee = db.query(models.User).filter(models.User.id == task_data.assigned_to_id).first()
        if not assignee:
            raise HTTPException(status_code=404, detail="Assigned user not found")

    new_task = models.Task(
        title          = task_data.title,
        description    = task_data.description,
        status         = task_data.status or "todo",
        priority       = task_data.priority or "medium",
        due_date       = task_data.due_date,
        created_by_id  = current_user.id,
        assigned_to_id = task_data.assigned_to_id,
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task


@router.get("/", response_model=list[schemas.TaskOut])
def list_tasks(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    List tasks based on role:
    - Admin → all tasks
    - Manager → tasks they created
    - Employee → tasks assigned to them
    """
    if current_user.role == "admin":
        return db.query(models.Task).all()

    elif current_user.role == "manager":
        return db.query(models.Task).filter(
            models.Task.created_by_id == current_user.id
        ).all()

    else:  # employee
        return db.query(models.Task).filter(
            models.Task.assigned_to_id == current_user.id
        ).all()


@router.get("/{task_id}", response_model=schemas.TaskOut)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get a single task by ID — with role-based access check"""
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Employees can only see their own assigned tasks
    if current_user.role == "employee" and task.assigned_to_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    return task


@router.put("/{task_id}", response_model=schemas.TaskOut)
def update_task(
    task_id: int,
    task_data: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Update a task.
    - Admin: can update anything
    - Manager: can update tasks they created
    - Employee: can only update status of tasks assigned to them
    """
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if current_user.role == "employee":
        # Employees can only update status of their assigned tasks
        if task.assigned_to_id != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")
        if task_data.status:
            task.status = task_data.status
        # ignore all other fields for employee
        db.commit()
        db.refresh(task)
        return task

    if current_user.role == "manager" and task.created_by_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only update your own tasks")

    # Apply updates — only update fields that were actually sent
    if task_data.title:       task.title       = task_data.title
    if task_data.description: task.description = task_data.description
    if task_data.status:      task.status      = task_data.status
    if task_data.priority:    task.priority    = task_data.priority
    if task_data.due_date:    task.due_date    = task_data.due_date

    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_manager_or_admin)  # employees cannot delete
):
    """Delete a task — Manager (own tasks) and Admin only"""
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if current_user.role == "manager" and task.created_by_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only delete your own tasks")

    db.delete(task)
    db.commit()
    return {"message": f"Task {task_id} deleted successfully"}


@router.patch("/{task_id}/assign", response_model=schemas.TaskOut)
def assign_task(
    task_id: int,
    assign_data: schemas.TaskAssign,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_manager_or_admin)  # employees cannot assign
):
    """Assign a task to a user — Manager and Admin only"""
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Check if target user exists
    assignee = db.query(models.User).filter(models.User.id == assign_data.assigned_to_id).first()
    if not assignee:
        raise HTTPException(status_code=404, detail="User to assign not found")

    task.assigned_to_id = assign_data.assigned_to_id
    db.commit()
    db.refresh(task)
    return task
