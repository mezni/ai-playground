from fastapi import APIRouter

from wasl.modules.identity.presentation.routes.auth import router as auth_router
from wasl.modules.identity.presentation.routes.users import router as users_router
from wasl.modules.identity.presentation.routes.roles import router as roles_router
from wasl.modules.identity.presentation.routes.profile import router as profile_router

router = APIRouter(
    prefix="/identity",
    tags=["Identity"],
)

router.include_router(auth_router)
router.include_router(users_router)
router.include_router(roles_router)
router.include_router(profile_router)
