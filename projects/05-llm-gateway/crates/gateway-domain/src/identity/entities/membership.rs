use std::collections::BTreeSet;

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::identity::{
    errors::IdentityDomainError,
    value_objects::ids::{MembershipId, OrganizationId, RoleId, UserId},
};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum MembershipStatus {
    Pending,
    Active,
    Suspended,
    Removed,
}

#[derive(Debug, Clone)]
pub struct Membership {
    id: MembershipId,
    user_id: UserId,
    organization_id: OrganizationId,
    status: MembershipStatus,
    roles: BTreeSet<RoleId>,
    created_at: DateTime<Utc>,
}

impl Membership {
    #[must_use]
    pub fn new(user_id: UserId, organization_id: OrganizationId) -> Self {
        Self {
            id: MembershipId::new(),
            user_id,
            organization_id,
            status: MembershipStatus::Pending,
            roles: BTreeSet::new(),
            created_at: Utc::now(),
        }
    }

    pub fn activate(&mut self) -> Result<(), IdentityDomainError> {
        if self.status != MembershipStatus::Pending {
            return Err(IdentityDomainError::InvalidMembershipTransition);
        }

        self.status = MembershipStatus::Active;
        Ok(())
    }

    pub fn suspend(&mut self) -> Result<(), IdentityDomainError> {
        if self.status != MembershipStatus::Active {
            return Err(IdentityDomainError::InvalidMembershipTransition);
        }

        self.status = MembershipStatus::Suspended;
        Ok(())
    }

    pub fn reactivate(&mut self) -> Result<(), IdentityDomainError> {
        if self.status != MembershipStatus::Suspended {
            return Err(IdentityDomainError::InvalidMembershipTransition);
        }

        self.status = MembershipStatus::Active;
        Ok(())
    }

    pub fn remove(&mut self) -> Result<(), IdentityDomainError> {
        if self.status == MembershipStatus::Removed {
            return Err(IdentityDomainError::MembershipAlreadyRemoved);
        }

        self.status = MembershipStatus::Removed;
        self.roles.clear();

        Ok(())
    }

    pub fn assign_role(&mut self, role_id: RoleId) -> Result<(), IdentityDomainError> {
        if self.status != MembershipStatus::Active {
            return Err(IdentityDomainError::MembershipNotActive);
        }

        self.roles.insert(role_id);
        Ok(())
    }

    pub fn remove_role(&mut self, role_id: RoleId) -> Result<(), IdentityDomainError> {
        if !self.roles.remove(&role_id) {
            return Err(IdentityDomainError::RoleNotAssigned);
        }

        Ok(())
    }

    #[must_use]
    pub fn is_active(&self) -> bool {
        self.status == MembershipStatus::Active
    }

    #[must_use]
    pub fn id(&self) -> MembershipId {
        self.id
    }

    #[must_use]
    pub fn user_id(&self) -> UserId {
        self.user_id
    }

    #[must_use]
    pub fn organization_id(&self) -> OrganizationId {
        self.organization_id
    }

    #[must_use]
    pub fn roles(&self) -> &BTreeSet<RoleId> {
        &self.roles
    }

    #[must_use]
    pub fn status(&self) -> MembershipStatus {
        self.status
    }

    #[must_use]
    pub fn created_at(&self) -> DateTime<Utc> {
        self.created_at
    }
}
