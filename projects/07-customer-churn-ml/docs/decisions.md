# Architecture and Data Decisions

## ADR-001: Preserve Raw Data

Decision:
Never modify the original source dataset.

Reason:
Preserve data lineage and reproducibility.

## ADR-002: Convert TotalCharges to Numeric

Decision:
Convert TotalCharges using pandas.to_numeric.

Reason:
The original column can contain whitespace values.

## ADR-003: Handle Zero-Tenure Customers

Decision:
Set missing TotalCharges to zero when tenure is zero.

Reason:
A customer with zero completed months can legitimately
have zero accumulated charges.

## ADR-004: Do Not Impute All Missing Values During Cleaning

Decision:
Keep unresolved missing values for the model preprocessing stage.

Reason:
Learned preprocessing statistics must be fitted using
training data only to avoid data leakage.

## ADR-005: Remove Exact Duplicate Records

Decision:
Remove exact duplicate rows.

Reason:
Prevent repeated observations from unnecessarily
influencing the dataset.


## ADR-006: Preserve Customer Identifier for Traceability

Decision:
Keep customerID in the engineered dataset but exclude it
from model input features.

Reason:
It helps trace records without introducing an arbitrary
identifier into model training.

## ADR-007: Create Tenure Groups

Decision:
Create tenure_group using four business-readable intervals.

Reason:
Provide an additional representation of customer relationship
duration while preserving the original tenure feature.

## ADR-008: Create Service Count

Decision:
Count selected services whose values are Yes.

Reason:
Represent the breadth of services subscribed to by each customer.

## ADR-009: Delay Categorical Encoding

Decision:
Keep categorical features in their original representation.

Reason:
Encoding will be implemented as part of the model preprocessing
pipeline after dataset splitting.
