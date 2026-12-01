use serde::{Deserialize, Serialize};
use uuid::Uuid;

use gateway_domain::identity::value_objects::ids::{ApiKeyId, OrganizationId, ProjectId, UserId};

macro_rules! define_application_id {
    ($name:ident) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
        pub struct $name(Uuid);

        impl $name {
            #[must_use]
            pub fn new() -> Self {
                Self(Uuid::new_v4())
            }

            #[must_use]
            pub fn from_uuid(value: Uuid) -> Self {
                Self(value)
            }

            #[must_use]
            pub fn as_uuid(&self) -> Uuid {
                self.0
            }
        }

        impl Default for $name {
            fn default() -> Self {
                Self::new()
            }
        }
    };
}

define_application_id!(SessionId);
define_application_id!(ServiceId);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum RuntimePermission {
    InferenceExecute,
    ModelList,
    UsageRead,
}

impl RuntimePermission {
    #[must_use]
    pub fn code(self) -> &'static str {
        match self {
            Self::InferenceExecute => "inference.execute",
            Self::ModelList => "model.list",
            Self::UsageRead => "usage.read",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ApiKeyPrincipal {
    pub api_key_id: ApiKeyId,
    pub project_id: ProjectId,
    pub organization_id: OrganizationId,
    pub permissions: Vec<RuntimePermission>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AdminPrincipal {
    pub user_id: UserId,
    pub session_id: SessionId,
    pub organization_ids: Vec<OrganizationId>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ServicePrincipal {
    pub service_id: ServiceId,
    pub workload_identity: String,
}
