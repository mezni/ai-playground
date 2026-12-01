use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::identity::{
    errors::IdentityDomainError,
    value_objects::{
        api_key_secret_hash::ApiKeySecretHash,
        ids::{ApiKeyId, OrganizationId, ProjectId},
    },
};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ApiKeyStatus {
    Active,
    Revoked,
}

#[derive(Debug, Clone)]
pub struct ApiKey {
    id: ApiKeyId,
    public_id: String,
    secret_hash: ApiKeySecretHash,
    name: String,
    project_id: ProjectId,
    organization_id: OrganizationId,
    status: ApiKeyStatus,
    expires_at: Option<DateTime<Utc>>,
    created_at: DateTime<Utc>,
    revoked_at: Option<DateTime<Utc>>,
}

impl ApiKey {
    pub fn new(
        public_id: String,
        secret_hash: ApiKeySecretHash,
        name: String,
        project_id: ProjectId,
        organization_id: OrganizationId,
        expires_at: Option<DateTime<Utc>>,
    ) -> Result<Self, IdentityDomainError> {
        if public_id.trim().is_empty() {
            return Err(IdentityDomainError::InvalidApiKeyPublicId);
        }

        if name.trim().is_empty() {
            return Err(IdentityDomainError::InvalidApiKeyName);
        }

        let now = Utc::now();

        if expires_at.is_some_and(|expiry| expiry <= now) {
            return Err(IdentityDomainError::InvalidExpiration);
        }

        Ok(Self {
            id: ApiKeyId::new(),
            public_id,
            secret_hash,
            name,
            project_id,
            organization_id,
            status: ApiKeyStatus::Active,
            expires_at,
            created_at: now,
            revoked_at: None,
        })
    }

    pub fn revoke(&mut self, now: DateTime<Utc>) -> Result<(), IdentityDomainError> {
        if self.status == ApiKeyStatus::Revoked {
            return Err(IdentityDomainError::ApiKeyAlreadyRevoked);
        }

        self.status = ApiKeyStatus::Revoked;
        self.revoked_at = Some(now);

        Ok(())
    }

    #[must_use]
    pub fn is_valid_at(&self, now: DateTime<Utc>) -> bool {
        self.status == ApiKeyStatus::Active && self.expires_at.is_none_or(|expiry| now < expiry)
    }

    #[must_use]
    pub fn id(&self) -> ApiKeyId {
        self.id
    }

    #[must_use]
    pub fn public_id(&self) -> &str {
        &self.public_id
    }

    #[must_use]
    pub fn secret_hash(&self) -> &ApiKeySecretHash {
        &self.secret_hash
    }

    #[must_use]
    pub fn project_id(&self) -> ProjectId {
        self.project_id
    }

    #[must_use]
    pub fn organization_id(&self) -> OrganizationId {
        self.organization_id
    }

    #[must_use]
    pub fn name(&self) -> &str {
        &self.name
    }

    #[must_use]
    pub fn status(&self) -> ApiKeyStatus {
        self.status
    }

    #[must_use]
    pub fn expires_at(&self) -> Option<DateTime<Utc>> {
        self.expires_at
    }

    #[must_use]
    pub fn created_at(&self) -> DateTime<Utc> {
        self.created_at
    }

    #[must_use]
    pub fn revoked_at(&self) -> Option<DateTime<Utc>> {
        self.revoked_at
    }
}
