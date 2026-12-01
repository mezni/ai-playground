import pandas as pd


SERVICE_COLUMNS = [
    "PhoneService",
    "MultipleLines",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
]

REQUIRED_COLUMNS = [
    "customerID",
    "tenure",
    "Contract",
    "Churn",
    *SERVICE_COLUMNS,
]


def validate_input(df: pd.DataFrame) -> None:
    """Validate the input dataset before feature engineering."""
    missing_columns = set(REQUIRED_COLUMNS) - set(df.columns)

    if missing_columns:
        raise ValueError(f"Missing required columns: {sorted(missing_columns)}")

    if df["tenure"].isna().any():
        raise ValueError("tenure cannot contain missing values.")

    if not df["Churn"].isin(["Yes", "No"]).all():
        raise ValueError("Churn must contain only Yes or No.")


def create_tenure_group(df: pd.DataFrame) -> pd.DataFrame:
    """Group customers according to their subscription tenure."""
    result = df.copy()

    result["tenure_group"] = pd.cut(
        result["tenure"],
        bins=[-1, 12, 24, 48, 72],
        labels=[
            "0-12 months",
            "13-24 months",
            "25-48 months",
            "49-72 months",
        ],
    )

    return result


def create_service_count(df: pd.DataFrame) -> pd.DataFrame:
    """
    Count selected services for each customer.

    A service contributes one when its value is Yes.
    """
    result = df.copy()

    result["service_count"] = result[SERVICE_COLUMNS].eq("Yes").sum(axis=1)

    return result


def create_contract_features(df: pd.DataFrame) -> pd.DataFrame:
    """Create contract-related binary features."""
    result = df.copy()

    result["is_month_to_month"] = (result["Contract"] == "Month-to-month").astype(
        "int8"
    )

    return result


def encode_target(df: pd.DataFrame) -> pd.DataFrame:
    """Convert the churn target into a binary variable."""
    result = df.copy()

    result["Churn"] = (
        result["Churn"]
        .map(
            {
                "No": 0,
                "Yes": 1,
            }
        )
        .astype("int8")
    )

    return result


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Execute the complete feature engineering pipeline."""
    validate_input(df)

    result = create_tenure_group(df)
    result = create_service_count(result)
    result = create_contract_features(result)
    result = encode_target(result)

    return result


def get_feature_columns(df: pd.DataFrame) -> list[str]:
    """Return model input columns, excluding ID and target."""
    excluded_columns = {"customerID", "Churn"}

    return [column for column in df.columns if column not in excluded_columns]
