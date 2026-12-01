from pathlib import Path

import pandas as pd

from customer_churn.features.engineering import (
    engineer_features,
    get_feature_columns,
)


def load_clean_dataset(file_path: Path) -> pd.DataFrame:
    """Load the cleaned dataset."""
    if not file_path.exists():
        raise FileNotFoundError(f"Dataset not found: {file_path}")

    return pd.read_csv(file_path)


def save_feature_dataset(
    df: pd.DataFrame,
    output_path: Path,
) -> None:
    """Save the engineered dataset."""
    output_path.parent.mkdir(parents=True, exist_ok=True)

    df.to_csv(output_path, index=False)


def run_feature_pipeline(
    input_path: Path,
    output_path: Path,
) -> pd.DataFrame:
    """Execute feature engineering and save its output."""
    df = load_clean_dataset(input_path)

    engineered_df = engineer_features(df)

    save_feature_dataset(engineered_df, output_path)

    print("\n=== Feature Engineering Results ===")
    print(f"Input shape: {df.shape}")
    print(f"Output shape: {engineered_df.shape}")

    print("\n=== New Features ===")
    print(
        engineered_df[
            [
                "tenure_group",
                "service_count",
                "is_month_to_month",
            ]
        ].head()
    )

    print("\n=== Model Features ===")
    print(get_feature_columns(engineered_df))

    print("\n=== Target Distribution ===")
    print(engineered_df["Churn"].value_counts())

    return engineered_df
