use std::collections::BTreeSet;

use serde::{Deserialize, Serialize};

use crate::identity::{
    errors::IdentityDomainError,
    value_objects::{ids::RoleId, permission::Permission},
};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RoleType {
    System,
    Custom,
}

#[derive(Debug, Clone)]
pub struct Role {
    id: RoleId,
    name: String,
    description: Option<String>,
    role_type: RoleType,
    permissions: BTreeSet<Permission>,
}

impl Role {
    pub fn new_system(
        name: String,
        permissions: BTreeSet<Permission>,
    ) -> Result<Self, IdentityDomainError> {
        Self::new(name, None, RoleType::System, permissions)
    }

    pub fn new_custom(
        name: String,
        description: Option<String>,
        permissions: BTreeSet<Permission>,
    ) -> Result<Self, IdentityDomainError> {
        Self::new(name, description, RoleType::Custom, permissions)
    }

    fn new(
        name: String,
        description: Option<String>,
        role_type: RoleType,
        permissions: BTreeSet<Permission>,
    ) -> Result<Self, IdentityDomainError> {
        if name.trim().is_empty() {
            return Err(IdentityDomainError::InvalidRoleName);
        }

        Ok(Self {
            id: RoleId::new(),
            name,
            description,
            role_type,
            permissions,
        })
    }

    pub fn grant_permission(&mut self, permission: Permission) -> Result<(), IdentityDomainError> {
        if self.role_type == RoleType::System {
            return Err(IdentityDomainError::SystemRoleImmutable);
        }

        self.permissions.insert(permission);
        Ok(())
    }

    pub fn revoke_permission(&mut self, permission: Permission) -> Result<(), IdentityDomainError> {
        if self.role_type == RoleType::System {
            return Err(IdentityDomainError::SystemRoleImmutable);
        }

        self.permissions.remove(&permission);
        Ok(())
    }

    #[must_use]
    pub fn has_permission(&self, permission: Permission) -> bool {
        self.permissions.contains(&permission)
    }

    #[must_use]
    pub fn id(&self) -> RoleId {
        self.id
    }

    #[must_use]
    pub fn name(&self) -> &str {
        &self.name
    }

    #[must_use]
    pub fn permissions(&self) -> &BTreeSet<Permission> {
        &self.permissions
    }

    #[must_use]
    pub fn role_type(&self) -> RoleType {
        self.role_type
    }

    #[must_use]
    pub fn description(&self) -> Option<&str> {
        self.description.as_deref()
    }
}
