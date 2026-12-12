class PasswordPolicyViolation(ValueError):
    """Raised when a password does not satisfy the password policy."""


class PasswordPolicy:
    MIN_LENGTH = 12
    MAX_LENGTH = 128

    @classmethod
    def validate(cls, password: str) -> None:
        if not isinstance(password, str):
            raise PasswordPolicyViolation("Password must be a string.")

        if len(password) < cls.MIN_LENGTH:
            raise PasswordPolicyViolation(
                f"Password must contain at least {cls.MIN_LENGTH} characters."
            )

        if len(password) > cls.MAX_LENGTH:
            raise PasswordPolicyViolation(
                f"Password must not exceed {cls.MAX_LENGTH} characters."
            )

        if password.isspace():
            raise PasswordPolicyViolation("Password cannot contain only whitespace.")
