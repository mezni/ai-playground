from pathlib import Path

from customer_churn.features.pipeline import run_feature_pipeline


def main() -> None:
    input_path = Path("data/interim/customer_churn_cleaned.csv")

    output_path = Path("data/processed/customer_churn_features.csv")

    run_feature_pipeline(input_path, output_path)


if __name__ == "__main__":
    main()
