from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd


def plot_churn_distribution(
    df: pd.DataFrame,
    output_dir: Path,
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)

    counts = df["Churn"].value_counts()

    ax = counts.plot(kind="bar", rot=0)

    ax.set_title("Customer Churn Distribution")
    ax.set_xlabel("Churn")
    ax.set_ylabel("Number of Customers")

    plt.tight_layout()
    plt.savefig(output_dir / "churn_distribution.png")
    plt.close()


def plot_tenure_distribution(
    df: pd.DataFrame,
    output_dir: Path,
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)

    df["tenure"].hist(bins=30)

    plt.title("Customer Tenure Distribution")
    plt.xlabel("Tenure (Months)")
    plt.ylabel("Number of Customers")

    plt.tight_layout()
    plt.savefig(output_dir / "tenure_distribution.png")
    plt.close()


def plot_monthly_charges_by_churn(
    df: pd.DataFrame,
    output_dir: Path,
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)

    df.boxplot(column="MonthlyCharges", by="Churn")

    plt.title("Monthly Charges by Churn")
    plt.suptitle("")
    plt.xlabel("Churn")
    plt.ylabel("Monthly Charges")

    plt.tight_layout()
    plt.savefig(output_dir / "monthly_charges_by_churn.png")
    plt.close()
