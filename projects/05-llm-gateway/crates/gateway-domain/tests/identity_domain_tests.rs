use std::collections::BTreeSet;

use chrono::{Duration, Utc};

use gateway_domain::identity::{
    entities::{
        api_key::ApiKey,
        membership::Membership,
        role::Role,
        user::{ExternalIdentity, User},
    },
    errors::IdentityDomainError,
    value_objects::{
        api_key_secret_hash::ApiKeySecretHash,
        ids::{OrganizationId, ProjectId, RoleId, UserId},
        permission::Permission,
    },
};

fn secret_hash() -> ApiKeySecretHash {
    ApiKeySecretHash::new("test_hash".to_string()).expect("valid test hash")
}

fn create_api_key() -> ApiKey {
    ApiKey::new(
        "public_123".to_string(),
        secret_hash(),
        "Production key".to_string(),
        ProjectId::new(),
        OrganizationId::new(),
        Some(Utc::now() + Duration::days(30)),
    )
    .expect("valid API key")
}

fn create_membership() -> Membership {
    Membership::new(UserId::new(), OrganizationId::new())
}

fn create_external_identity() -> ExternalIdentity {
    ExternalIdentity::new("keycloak".to_string(), "subject-123".to_string())
        .expect("valid external identity")
}

mod ids {
    use super::*;

    #[test]
    fn generates_unique_user_ids() {
        assert_ne!(UserId::new(), UserId::new());
    }

    #[test]
    fn preserves_uuid_value() {
        let uuid = uuid::Uuid::new_v4();

        assert_eq!(UserId::from_uuid(uuid).as_uuid(), uuid);
    }
}

mod user {
    use super::*;

    #[test]
    fn creates_active_user() {
        let user = User::new(create_external_identity(), None);

        assert!(user.is_active());
    }

    #[test]
    fn suspends_user() {
        let mut user = User::new(create_external_identity(), None);

        user.suspend();

        assert_eq!(
            user.status(),
            gateway_domain::identity::entities::user::UserStatus::Suspended
        );
    }

    #[test]
    fn reactivates_suspended_user() {
        let mut user = User::new(create_external_identity(), None);
        user.suspend();

        user.activate();

        assert!(user.is_active());
    }

    #[test]
    fn rejects_empty_provider() {
        let result = ExternalIdentity::new(" ".to_string(), "subject-123".to_string());

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::InvalidExternalIdentityProvider
        );
    }

    #[test]
    fn rejects_empty_subject() {
        let result = ExternalIdentity::new("keycloak".to_string(), " ".to_string());

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::InvalidExternalIdentitySubject
        );
    }
}

mod api_key_secret_hash {
    use super::*;

    #[test]
    fn accepts_encoded_hash() {
        let hash = ApiKeySecretHash::new("encoded_hash".to_string()).expect("valid hash");

        assert_eq!(hash.as_str(), "encoded_hash");
    }

    #[test]
    fn rejects_empty_hash() {
        let result = ApiKeySecretHash::new(" ".to_string());

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::InvalidApiKeySecretHash
        );
    }
}

mod api_key {
    use super::*;

    #[test]
    fn creates_active_api_key() {
        let key = create_api_key();

        assert!(key.is_valid_at(Utc::now()));
    }

    #[test]
    fn revokes_api_key() {
        let mut key = create_api_key();

        key.revoke(Utc::now()).expect("revocation succeeds");

        assert!(!key.is_valid_at(Utc::now()));
    }

    #[test]
    fn rejects_second_revocation() {
        let mut key = create_api_key();
        key.revoke(Utc::now()).expect("first revocation succeeds");

        let result = key.revoke(Utc::now());

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::ApiKeyAlreadyRevoked
        );
    }

    #[test]
    fn records_revocation_time() {
        let mut key = create_api_key();
        let now = Utc::now();

        key.revoke(now).expect("revocation succeeds");

        assert_eq!(key.revoked_at(), Some(now));
    }

    #[test]
    fn rejects_expired_api_key_creation() {
        let result = ApiKey::new(
            "public_456".to_string(),
            secret_hash(),
            "Expired key".to_string(),
            ProjectId::new(),
            OrganizationId::new(),
            Some(Utc::now() - Duration::days(1)),
        );

        assert_eq!(result.unwrap_err(), IdentityDomainError::InvalidExpiration);
    }

    #[test]
    fn rejects_empty_public_id() {
        let result = ApiKey::new(
            " ".to_string(),
            secret_hash(),
            "Production key".to_string(),
            ProjectId::new(),
            OrganizationId::new(),
            None,
        );

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::InvalidApiKeyPublicId
        );
    }

    #[test]
    fn rejects_empty_name() {
        let result = ApiKey::new(
            "public_123".to_string(),
            secret_hash(),
            " ".to_string(),
            ProjectId::new(),
            OrganizationId::new(),
            None,
        );

        assert_eq!(result.unwrap_err(), IdentityDomainError::InvalidApiKeyName);
    }

    #[test]
    fn rejects_validation_after_expiration() {
        let key = create_api_key();
        let expiry = key.expires_at().expect("test key has expiration");

        assert!(!key.is_valid_at(expiry + Duration::seconds(1)));
    }
}

mod membership {
    use super::*;

    #[test]
    fn activates_membership() {
        let mut membership = create_membership();

        membership.activate().expect("activation succeeds");

        assert!(membership.is_active());
    }

    #[test]
    fn rejects_role_assignment_to_pending_membership() {
        let mut membership = create_membership();

        let result = membership.assign_role(RoleId::new());

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::MembershipNotActive
        );
    }

    #[test]
    fn assigns_role_to_active_membership() {
        let mut membership = create_membership();
        membership.activate().expect("activation succeeds");
        let role_id = RoleId::new();

        membership
            .assign_role(role_id)
            .expect("assignment succeeds");

        assert!(membership.roles().contains(&role_id));
    }

    #[test]
    fn rejects_duplicate_role_removal() {
        let mut membership = create_membership();

        let result = membership.remove_role(RoleId::new());

        assert_eq!(result.unwrap_err(), IdentityDomainError::RoleNotAssigned);
    }

    #[test]
    fn suspends_active_membership() {
        let mut membership = create_membership();
        membership.activate().expect("activation succeeds");

        membership.suspend().expect("suspension succeeds");

        assert_eq!(
            membership.status(),
            gateway_domain::identity::entities::membership::MembershipStatus::Suspended
        );
    }

    #[test]
    fn reactivates_suspended_membership() {
        let mut membership = create_membership();
        membership.activate().expect("activation succeeds");
        membership.suspend().expect("suspension succeeds");

        membership.reactivate().expect("reactivation succeeds");

        assert!(membership.is_active());
    }

    #[test]
    fn rejects_reactivation_of_removed_membership() {
        let mut membership = create_membership();
        membership.activate().expect("activation succeeds");
        membership.remove().expect("removal succeeds");

        let result = membership.reactivate();

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::InvalidMembershipTransition
        );
    }

    #[test]
    fn clears_roles_when_membership_is_removed() {
        let mut membership = create_membership();
        membership.activate().expect("activation succeeds");
        membership
            .assign_role(RoleId::new())
            .expect("assignment succeeds");

        membership.remove().expect("removal succeeds");

        assert!(membership.roles().is_empty());
    }

    #[test]
    fn rejects_second_removal() {
        let mut membership = create_membership();
        membership.remove().expect("first removal succeeds");

        let result = membership.remove();

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::MembershipAlreadyRemoved
        );
    }
}

mod role {
    use super::*;

    fn permissions() -> BTreeSet<Permission> {
        BTreeSet::from([Permission::ProjectRead])
    }

    #[test]
    fn creates_custom_role_with_permissions() {
        let role = Role::new_custom(
            "Developer".to_string(),
            Some("Project developer".to_string()),
            permissions(),
        )
        .expect("valid role");

        assert!(role.has_permission(Permission::ProjectRead));
    }

    #[test]
    fn rejects_empty_role_name() {
        let result = Role::new_custom(" ".to_string(), None, BTreeSet::new());

        assert_eq!(result.unwrap_err(), IdentityDomainError::InvalidRoleName);
    }

    #[test]
    fn grants_permission_to_custom_role() {
        let mut role =
            Role::new_custom("Developer".to_string(), None, BTreeSet::new()).expect("valid role");

        role.grant_permission(Permission::ProjectRead)
            .expect("grant succeeds");

        assert!(role.has_permission(Permission::ProjectRead));
    }

    #[test]
    fn revokes_permission_from_custom_role() {
        let mut role =
            Role::new_custom("Developer".to_string(), None, permissions()).expect("valid role");

        role.revoke_permission(Permission::ProjectRead)
            .expect("revoke succeeds");

        assert!(!role.has_permission(Permission::ProjectRead));
    }

    #[test]
    fn rejects_modification_of_system_role() {
        let mut role = Role::new_system("Viewer".to_string(), BTreeSet::new()).expect("valid role");

        let result = role.grant_permission(Permission::ProjectDelete);

        assert_eq!(
            result.unwrap_err(),
            IdentityDomainError::SystemRoleImmutable
        );
    }
}

mod permission {
    use super::*;

    #[test]
    fn keeps_permission_code_stable() {
        assert_eq!(Permission::ProjectRead.code(), "project.read");
    }

    #[test]
    fn keeps_catalog_codes_unique() {
        let codes: BTreeSet<_> = Permission::ALL
            .iter()
            .map(|permission| permission.code())
            .collect();

        assert_eq!(codes.len(), Permission::ALL.len());
    }

    #[test]
    fn displays_permission_code() {
        assert_eq!(Permission::AuditRead.to_string(), "audit.read");
    }
}
