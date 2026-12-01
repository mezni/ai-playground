use gateway_domain::identity::{
    value_objects::ids::{ApiKeyId, OrganizationId, ProjectId, ProviderId},
    value_objects::permission::Permission,
};

use crate::identity::principals::AdminPrincipal;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Resource {
    Organization(OrganizationId),
    Project(ProjectId),
    Provider(ProviderId),
    ApiKey(ApiKeyId),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AuthorizationRequest {
    pub principal: AdminPrincipal,
    pub permission: Permission,
    pub resource: Resource,
}
