import pandas as pd
import pytest

from customer_churn.data.cleaning import (
    clean_dataset,
    convert_data_types,
    handle_total_charges,
    remove_exact_duplicates,
)


@pytest.fixture
def sample_data() -> pd.DataFrame:
    return pd.DataFrame(
        {
            "customerID": ["C001", "C002"],
            "tenure": [0, 12],
            "MonthlyCharges": [29.85, 70.35],
            "TotalCharges": [" ", "844.20"],
            "Churn": ["No", "Yes"],
        }
    )


def test_total_charges_conversion(sample_data):
    result = convert_data_types(sample_data)

    assert pd.api.types.is_numeric_dtype(result["TotalCharges"])


def test_zero_tenure_missing_total_charges_is_zero(sample_data):
    converted = convert_data_types(sample_data)

    result = handle_total_charges(converted)

    assert result.loc[0, "TotalCharges"] == 0.0


def test_exact_duplicate_removal(sample_data):
    duplicated = pd.concat(
        [sample_data, sample_data.iloc[[0]]],
        ignore_index=True,
    )

    result = remove_exact_duplicates(duplicated)

    assert len(result) == 2


def test_clean_dataset(sample_data):
    result = clean_dataset(sample_data)

    assert result["customerID"].is_unique
    assert result.loc[0, "TotalCharges"] == 0.0
    assert result.loc[1, "TotalCharges"] == 844.20


def test_invalid_churn_category_is_rejected(sample_data):
    sample_data.loc[0, "Churn"] = "Unknown"

    with pytest.raises(ValueError, match="unexpected categories"):
        clean_dataset(sample_data)
