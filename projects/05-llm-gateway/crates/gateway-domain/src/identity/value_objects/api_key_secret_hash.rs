use crate::identity::errors::IdentityDomainError;

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct ApiKeySecretHash(String);

impl ApiKeySecretHash {
    pub fn new(encoded_hash: String) -> Result<Self, IdentityDomainError> {
        if encoded_hash.trim().is_empty() {
            return Err(IdentityDomainError::InvalidApiKeySecretHash);
        }

        Ok(Self(encoded_hash))
    }

    #[must_use]
    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl AsRef<str> for ApiKeySecretHash {
    fn as_ref(&self) -> &str {
        self.as_str()
    }
}
