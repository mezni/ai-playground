from pathlib import Path

import pandas as pd


def load_dataset(file_path: Path) -> pd.DataFrame:
    """Load the raw customer churn dataset."""
    if not file_path.exists():
        raise FileNotFoundError(f"Dataset not found: {file_path}")

    return pd.read_csv(file_path)


def inspect_dataset(df: pd.DataFrame) -> None:
    """Display the dataset's structure and basic statistics."""
    print("\n=== Dataset shape ===")
    print(f"Rows: {df.shape[0]}")
    print(f"Columns: {df.shape[1]}")

    print("\n=== First five records ===")
    print(df.head())

    print("\n=== Column names ===")
    print(df.columns.tolist())

    print("\n=== Data types and non-null counts ===")
    df.info()

    print("\n=== Numerical statistics ===")
    print(df.describe())

    print("\n=== Categorical statistics ===")
    print(df.describe(include="object"))


def inspect_data_quality(df: pd.DataFrame) -> None:
    """Inspect missing values, duplicates and target distribution."""
    print("\n=== Missing values ===")
    print(df.isnull().sum().sort_values(ascending=False))

    print("\n=== Duplicate rows ===")
    print(f"Duplicate count: {df.duplicated().sum()}")

    print("\n=== Target distribution ===")
    print(df["Churn"].value_counts(dropna=False))

    print("\n=== Target distribution (%) ===")
    print((df["Churn"].value_counts(normalize=True, dropna=False) * 100).round(2))


def inspect_feature_types(df: pd.DataFrame) -> None:
    """Separate numerical and categorical columns."""
    numerical_columns = df.select_dtypes(include="number").columns.tolist()
    categorical_columns = df.select_dtypes(
        include=["object", "category", "bool"]
    ).columns.tolist()

    print("\n=== Numerical features ===")
    print(numerical_columns)

    print("\n=== Categorical features ===")
    print(categorical_columns)
