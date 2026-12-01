use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::identity::{errors::IdentityDomainError, value_objects::ids::UserId};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum UserStatus {
    Active,
    Suspended,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ExternalIdentity {
    provider: String,
    subject: String,
}

impl ExternalIdentity {
    pub fn new(provider: String, subject: String) -> Result<Self, IdentityDomainError> {
        if provider.trim().is_empty() {
            return Err(IdentityDomainError::InvalidExternalIdentityProvider);
        }

        if subject.trim().is_empty() {
            return Err(IdentityDomainError::InvalidExternalIdentitySubject);
        }

        Ok(Self { provider, subject })
    }

    #[must_use]
    pub fn provider(&self) -> &str {
        &self.provider
    }

    #[must_use]
    pub fn subject(&self) -> &str {
        &self.subject
    }
}

#[derive(Debug, Clone)]
pub struct User {
    id: UserId,
    external_identity: ExternalIdentity,
    email: Option<String>,
    status: UserStatus,
    created_at: DateTime<Utc>,
}

impl User {
    #[must_use]
    pub fn new(external_identity: ExternalIdentity, email: Option<String>) -> Self {
        Self {
            id: UserId::new(),
            external_identity,
            email,
            status: UserStatus::Active,
            created_at: Utc::now(),
        }
    }

    pub fn suspend(&mut self) {
        self.status = UserStatus::Suspended;
    }

    pub fn activate(&mut self) {
        self.status = UserStatus::Active;
    }

    #[must_use]
    pub fn is_active(&self) -> bool {
        self.status == UserStatus::Active
    }

    #[must_use]
    pub fn id(&self) -> UserId {
        self.id
    }

    #[must_use]
    pub fn external_identity(&self) -> &ExternalIdentity {
        &self.external_identity
    }

    #[must_use]
    pub fn email(&self) -> Option<&str> {
        self.email.as_deref()
    }

    #[must_use]
    pub fn status(&self) -> UserStatus {
        self.status
    }

    #[must_use]
    pub fn created_at(&self) -> DateTime<Utc> {
        self.created_at
    }
}
