from fastapi import APIRouter, Depends

from wasl.modules.identity.presentation.dependencies import require_permission

router = APIRouter(prefix="/me", tags=["Profile"])


@router.get(
    "",
    dependencies=[Depends(require_permission("identity.profile.read"))],
)
def get_my_profile():
    """Get the current user's profile - requires identity.profile.read permission.

    In a full implementation, this would return the authenticated user's own profile data.
    """
    return {"message": "Current user profile (placeholder)"}
