# Data Exploration Report

## Dataset
IBM Telco Customer Churn

## Business Problem
Predict customer subscription cancellation.

## Dataset Overview

- Number of records: 7043
- Number of columns: 21
- Numerical columns: 3 (`SeniorCitizen`, `tenure`, `MonthlyCharges`)
- Categorical columns: 18 (including `TotalCharges` stored as text and the `Churn` target)

## Target Analysis

- Target column: `Churn`
- Churned customers: 1869
- Retained customers: 5174
- Churn percentage: 26.54%

The target is imbalanced: 73.46% retained and 26.54% churned.

## Data Quality

- Missing values: 0 NaN values, but `TotalCharges` contains 11 whitespace-only values
- Duplicate records: 0
- Unexpected data types: `TotalCharges` is stored as text instead of numeric
- Suspicious values:
  - 11 customers have `tenure == 0`
  - All 11 whitespace `TotalCharges` values belong to zero-tenure customers
  - `SeniorCitizen` is encoded as `0`/`1` rather than a text category
  - Several categorical columns use sentinel values such as `No internet service` and `No phone service`

## Initial Observations

1. The dataset contains no exact duplicate rows.
2. `TotalCharges` is numeric in meaning but stored as text, likely because of whitespace values.
3. Churn is imbalanced, so accuracy alone may be misleading during model evaluation.
4. `customerID` is a unique identifier and is unlikely to be a useful model feature.
5. `tenure`, `MonthlyCharges`, and `TotalCharges` describe customer value over time and are likely important predictors.

## Questions for Data Cleaning

1. Why is TotalCharges stored as text?
2. Are there missing or invalid values?
3. Should customerID be excluded from model features?
4. Should whitespace TotalCharges values for zero-tenure customers be set to zero?
