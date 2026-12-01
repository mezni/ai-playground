from pathlib import Path

import pandas as pd


def load_raw_dataset(file_path: Path) -> pd.DataFrame:
    """Load the original dataset without modifying the source file."""
    if not file_path.exists():
        raise FileNotFoundError(f"Dataset not found: {file_path}")

    return pd.read_csv(file_path)


def normalize_string_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Remove leading/trailing whitespace from text columns."""
    cleaned = df.copy()

    for column in cleaned.select_dtypes(include="object").columns:
        cleaned[column] = cleaned[column].str.strip()

    return cleaned


def remove_empty_strings(df: pd.DataFrame) -> pd.DataFrame:
    """Convert empty strings into proper missing values."""
    cleaned = df.copy()

    cleaned = cleaned.replace(r"^\s*$", pd.NA, regex=True)

    return cleaned


def convert_data_types(df: pd.DataFrame) -> pd.DataFrame:
    """Convert columns to their appropriate data types."""
    cleaned = df.copy()

    cleaned["TotalCharges"] = pd.to_numeric(
        cleaned["TotalCharges"],
        errors="coerce",
    )

    return cleaned


def remove_exact_duplicates(df: pd.DataFrame) -> pd.DataFrame:
    """Remove exact duplicate rows."""
    return df.drop_duplicates().copy()


def handle_total_charges(df: pd.DataFrame) -> pd.DataFrame:
    """
    Resolve missing TotalCharges for customers with zero tenure.

    Missing TotalCharges for customers with positive tenure
    remain missing for further investigation.
    """
    cleaned = df.copy()

    zero_tenure_mask = cleaned["TotalCharges"].isna() & cleaned["tenure"].eq(0)

    cleaned.loc[zero_tenure_mask, "TotalCharges"] = 0.0

    return cleaned


def validate_dataset(df: pd.DataFrame) -> None:
    """Check required columns and basic business rules."""
    required_columns = {
        "customerID",
        "tenure",
        "MonthlyCharges",
        "TotalCharges",
        "Churn",
    }

    missing_columns = required_columns - set(df.columns)

    if missing_columns:
        raise ValueError(f"Missing required columns: {sorted(missing_columns)}")

    if df["customerID"].isna().any():
        raise ValueError("customerID cannot contain missing values.")

    if df["customerID"].duplicated().any():
        raise ValueError("customerID must be unique.")

    if df["Churn"].isna().any():
        raise ValueError("Target column Churn cannot contain missing values.")

    invalid_churn = ~df["Churn"].isin(["Yes", "No"])

    if invalid_churn.any():
        raise ValueError("Churn contains unexpected categories.")

    if (df["tenure"] < 0).any():
        raise ValueError("tenure cannot be negative.")

    if (df["MonthlyCharges"] < 0).any():
        raise ValueError("MonthlyCharges cannot be negative.")

    if (df["TotalCharges"].dropna() < 0).any():
        raise ValueError("TotalCharges cannot be negative.")


def clean_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Execute the complete data-cleaning pipeline."""
    cleaned = normalize_string_columns(df)
    cleaned = remove_empty_strings(cleaned)
    cleaned = convert_data_types(cleaned)
    cleaned = remove_exact_duplicates(cleaned)
    cleaned = handle_total_charges(cleaned)

    validate_dataset(cleaned)

    return cleaned


def save_clean_dataset(
    df: pd.DataFrame,
    output_path: Path,
) -> None:
    """Save the cleaned dataset."""
    output_path.parent.mkdir(parents=True, exist_ok=True)

    df.to_csv(output_path, index=False)
