from collections.abc import Callable

from fastapi import Depends, HTTPException, status

from wasl.modules.identity.application.services.authorization_service import (
    AuthorizationService,
)
from wasl.modules.identity.domain.value_objects import (
    Permission,
    UserId,
)

# Reuse the existing authenticated-user dependency from Step 10.
from wasl.modules.identity.presentation.auth_dependencies import (
    get_current_user,
)

# Reuse the existing composition provider for the Unit of Work.
from wasl.modules.identity.presentation.container import (
    get_identity_uow,
)


def require_permission(
    permission_code: str,
) -> Callable:
    required_permission = Permission(permission_code)

    def dependency(
        current_user=Depends(get_current_user),
        uow=Depends(get_identity_uow),
    ) -> None:
        authorization = AuthorizationService(uow)

        allowed = authorization.has_permission(
            current_user.id,
            required_permission,
        )

        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action.",
            )

    return dependency
