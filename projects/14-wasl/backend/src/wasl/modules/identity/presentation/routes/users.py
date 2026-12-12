from fastapi import APIRouter, Depends

from wasl.modules.identity.presentation.dependencies import require_permission

router = APIRouter(prefix="/users", tags=["Users"])


@router.get(
    "/",
    dependencies=[Depends(require_permission("identity.users.read"))],
)
def list_users():
    """List users - requires identity.users.read permission.

    In a full implementation, this would delegate to a user-list application use case.
    """
    return {"message": "List of users (placeholder)"}


@router.get(
    "/{user_id}",
    dependencies=[Depends(require_permission("identity.users.read"))],
)
def get_user(user_id: int):
    """Get a specific user - requires identity.users.read permission."""
    return {"message": f"User {user_id} (placeholder)"}
