# Data Cleaning Report

## Dataset
IBM Telco Customer Churn

## Business Problem
Predict customer subscription cancellation.

## Input and Output

- Raw dataset: `data/raw/WA_Fn-UseC_-Telco-Customer-Churn.csv`
- Cleaned dataset: `data/interim/customer_churn_cleaned.csv`
- Records before cleaning: 7043
- Records after cleaning: 7043
- Columns before cleaning: 21
- Columns after cleaning: 21

## Cleaning Steps

### 1. Preserve Raw Data

The original dataset was left unchanged.
All cleaning operations were applied to a separate file in `data/interim/`.

### 2. Convert TotalCharges to Numeric

- Original data type: text (`str`)
- New data type: numeric (`float64`)
- Values containing only whitespace: 11

### 3. Handle Zero-Tenure Customers

All 11 whitespace `TotalCharges` values belonged to customers
with `tenure == 0`. Their `TotalCharges` were set to `0.0`.

### 4. Remove Exact Duplicate Records

- Duplicate records found in raw data: 0
- Duplicate records removed: 0

### 5. Defer Remaining Imputation

No additional missing values were imputed during cleaning.
Any unresolved missing values are left for model preprocessing
to avoid data leakage (see ADR-004).

## Data Quality After Cleaning

- Missing values: 0
- Duplicate records: 0
- `TotalCharges` data type: `float64`
- Rows with zero tenure and zero total charges: 11

## Initial Observations

1. `TotalCharges` was stored as text because of whitespace values.
2. All blank `TotalCharges` values belonged to zero-tenure customers.
3. The dataset contains no exact duplicate rows.

## Questions for Feature Engineering

1. Should `customerID` be excluded from model features?
2. Which categorical columns should be encoded, and with which method?
3. Should `Churn` be encoded as a binary target (0/1)?
