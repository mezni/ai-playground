use thiserror::Error;

#[derive(Debug, Error, PartialEq, Eq)]
pub enum IdentityDomainError {
    #[error("Invalid external identity provider")]
    InvalidExternalIdentityProvider,

    #[error("Invalid external identity subject")]
    InvalidExternalIdentitySubject,

    #[error("Invalid API key public identifier")]
    InvalidApiKeyPublicId,

    #[error("Invalid API key name")]
    InvalidApiKeyName,

    #[error("Invalid API key secret hash")]
    InvalidApiKeySecretHash,

    #[error("Invalid API key expiration")]
    InvalidExpiration,

    #[error("API key has already been revoked")]
    ApiKeyAlreadyRevoked,

    #[error("Invalid membership state transition")]
    InvalidMembershipTransition,

    #[error("Membership is not active")]
    MembershipNotActive,

    #[error("Membership has already been removed")]
    MembershipAlreadyRemoved,

    #[error("Role is not assigned")]
    RoleNotAssigned,

    #[error("Role name cannot be empty")]
    InvalidRoleName,

    #[error("System roles cannot be modified")]
    SystemRoleImmutable,
}
