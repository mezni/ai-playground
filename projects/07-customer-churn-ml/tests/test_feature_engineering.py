import pandas as pd
import pytest

from customer_churn.features.engineering import (
    create_service_count,
    create_tenure_group,
    encode_target,
    engineer_features,
    get_feature_columns,
)


@pytest.fixture
def sample_data() -> pd.DataFrame:
    return pd.DataFrame(
        {
            "customerID": ["C001", "C002"],
            "tenure": [6, 36],
            "Contract": ["Month-to-month", "Two year"],
            "PhoneService": ["Yes", "Yes"],
            "MultipleLines": ["No", "Yes"],
            "OnlineSecurity": ["Yes", "No"],
            "OnlineBackup": ["No", "Yes"],
            "DeviceProtection": ["No", "No"],
            "TechSupport": ["No", "Yes"],
            "StreamingTV": ["No", "Yes"],
            "StreamingMovies": ["No", "No"],
            "Churn": ["Yes", "No"],
        }
    )


def test_create_tenure_group(sample_data):
    result = create_tenure_group(sample_data)

    assert result.loc[0, "tenure_group"] == "0-12 months"
    assert result.loc[1, "tenure_group"] == "25-48 months"


def test_create_service_count(sample_data):
    result = create_service_count(sample_data)

    assert result.loc[0, "service_count"] == 2
    assert result.loc[1, "service_count"] == 5


def test_encode_target(sample_data):
    result = encode_target(sample_data)

    assert result["Churn"].tolist() == [1, 0]


def test_feature_engineering(sample_data):
    result = engineer_features(sample_data)

    assert "tenure_group" in result.columns
    assert "service_count" in result.columns
    assert "is_month_to_month" in result.columns

    assert result["is_month_to_month"].tolist() == [1, 0]


def test_customer_id_and_target_are_not_model_features(sample_data):
    result = engineer_features(sample_data)

    features = get_feature_columns(result)

    assert "customerID" not in features
    assert "Churn" not in features


def test_invalid_target_is_rejected(sample_data):
    sample_data.loc[0, "Churn"] = "Unknown"

    with pytest.raises(ValueError, match="Churn must contain"):
        engineer_features(sample_data)
