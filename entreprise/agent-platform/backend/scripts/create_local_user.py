import getpass

from enterprise_agent_platform.db.session import SessionLocal
from enterprise_agent_platform.services.user_provisioning import create_local_user


def main() -> None:
    email = input("User email: ").strip()
    display_name = input("Display name: ").strip()
    password = getpass.getpass("Password (minimum 12 characters): ")
    confirmation = getpass.getpass("Confirm password: ")

    if len(password) < 12:
        raise SystemExit("Password must contain at least 12 characters.")
    if password != confirmation:
        raise SystemExit("Passwords do not match.")

    with SessionLocal() as db:
        try:
            user = create_local_user(db, email=email, display_name=display_name, password=password)
        except ValueError as exc:
            raise SystemExit(str(exc)) from exc
    print(f"Created local user: {user.email} ({user.id})")


if __name__ == "__main__":
    main()
