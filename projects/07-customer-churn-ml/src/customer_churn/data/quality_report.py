import pandas as pd


def generate_quality_report(
    raw_df: pd.DataFrame,
    cleaned_df: pd.DataFrame,
) -> None:
    """Compare data quality before and after cleaning."""

    print("\n=== Data Cleaning Report ===")

    print(f"Raw rows: {len(raw_df)}")
    print(f"Cleaned rows: {len(cleaned_df)}")
    print(f"Rows removed: {len(raw_df) - len(cleaned_df)}")

    print("\n=== Remaining Missing Values ===")
    print(cleaned_df.isna().sum())

    print("\n=== Final Data Types ===")
    print(cleaned_df.dtypes)

    print("\n=== Duplicate Records ===")
    print(cleaned_df.duplicated().sum())

    print("\n=== Duplicate Customer IDs ===")
    print(cleaned_df["customerID"].duplicated().sum())
