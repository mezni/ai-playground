from fastapi import APIRouter, Depends

from wasl.modules.identity.presentation.dependencies import require_permission

router = APIRouter(prefix="/roles", tags=["Roles"])


@router.post(
    "/",
    dependencies=[Depends(require_permission("identity.roles.manage"))],
)
def create_role():
    """Create a role - requires identity.roles.manage permission.

    In a full implementation, this would delegate to the CreateRole application use case.
    """
    return {"message": "Role created (placeholder)"}


@router.get(
    "/",
    dependencies=[Depends(require_permission("identity.roles.read"))],
)
def list_roles():
    """List roles - requires identity.roles.read permission."""
    return {"message": "List of roles (placeholder)"}
