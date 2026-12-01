use std::fmt;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
pub enum Permission {
    OrganizationRead,
    OrganizationUpdate,
    MemberRead,
    MemberInvite,
    MemberRemove,
    ProjectCreate,
    ProjectRead,
    ProjectUpdate,
    ProjectDelete,
    ApiKeyCreate,
    ApiKeyRead,
    ApiKeyRevoke,
    ProviderCreate,
    ProviderRead,
    ProviderUpdate,
    CredentialConfigure,
    CredentialRotate,
    CredentialDelete,
    ModelRead,
    RoutingRead,
    RoutingUpdate,
    UsageRead,
    BillingRead,
    AuditRead,
}

impl Permission {
    pub const ALL: [Self; 24] = [
        Self::OrganizationRead,
        Self::OrganizationUpdate,
        Self::MemberRead,
        Self::MemberInvite,
        Self::MemberRemove,
        Self::ProjectCreate,
        Self::ProjectRead,
        Self::ProjectUpdate,
        Self::ProjectDelete,
        Self::ApiKeyCreate,
        Self::ApiKeyRead,
        Self::ApiKeyRevoke,
        Self::ProviderCreate,
        Self::ProviderRead,
        Self::ProviderUpdate,
        Self::CredentialConfigure,
        Self::CredentialRotate,
        Self::CredentialDelete,
        Self::ModelRead,
        Self::RoutingRead,
        Self::RoutingUpdate,
        Self::UsageRead,
        Self::BillingRead,
        Self::AuditRead,
    ];

    #[must_use]
    pub fn code(self) -> &'static str {
        match self {
            Self::OrganizationRead => "organization.read",
            Self::OrganizationUpdate => "organization.update",
            Self::MemberRead => "member.read",
            Self::MemberInvite => "member.invite",
            Self::MemberRemove => "member.remove",
            Self::ProjectCreate => "project.create",
            Self::ProjectRead => "project.read",
            Self::ProjectUpdate => "project.update",
            Self::ProjectDelete => "project.delete",
            Self::ApiKeyCreate => "api_key.create",
            Self::ApiKeyRead => "api_key.read",
            Self::ApiKeyRevoke => "api_key.revoke",
            Self::ProviderCreate => "provider.create",
            Self::ProviderRead => "provider.read",
            Self::ProviderUpdate => "provider.update",
            Self::CredentialConfigure => "credential.configure",
            Self::CredentialRotate => "credential.rotate",
            Self::CredentialDelete => "credential.delete",
            Self::ModelRead => "model.read",
            Self::RoutingRead => "routing.read",
            Self::RoutingUpdate => "routing.update",
            Self::UsageRead => "usage.read",
            Self::BillingRead => "billing.read",
            Self::AuditRead => "audit.read",
        }
    }
}

impl fmt::Display for Permission {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.code())
    }
}
