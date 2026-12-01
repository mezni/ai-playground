# Feature Catalog

## Original Features

| Feature | Type | Description |
|---|---|---|
| tenure | Numerical | Months with company |
| Contract | Categorical | Contract type |
| MonthlyCharges | Numerical | Monthly subscription cost |
| TotalCharges | Numerical | Accumulated subscription cost |
| InternetService | Categorical | Internet service type |

## Engineered Features

| Feature | Type | Description |
|---|---|---|
| tenure_group | Categorical | Customer tenure category |
| service_count | Numerical | Count of selected subscribed services |
| is_month_to_month | Binary | Month-to-month contract indicator |

## Target

| Feature | Type | Description |
|---|---|---|
| Churn | Binary | 0 = No, 1 = Yes |

## Excluded from Model Inputs

| Feature | Reason |
|---|---|
| customerID | Identifier, not a meaningful predictive measurement |

## Encoding Strategy

Categorical features will be encoded during model preprocessing.

Numerical scaling will also be handled during preprocessing.

Learned transformations will be fitted using training data only.
