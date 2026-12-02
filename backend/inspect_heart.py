

import pandas as pd

file_path = "datasets/processed.cleveland.data"

columns = [
    "age", "sex", "cp", "trestbps", "chol",
    "fbs", "restecg", "thalach", "exang",
    "oldpeak", "slope", "ca", "thal", "target"
]

df = pd.read_csv(
    file_path,
    header=None,
    names=columns,
    na_values="?"
)

print("\n--- FIRST 5 RECORDS ---")
print(df.head())

print("\n--- DATASET SHAPE ---")
print(df.shape)

print("\n--- MISSING VALUES ---")
print(df.isnull().sum())

print("\n--- DATA TYPES ---")
print(df.dtypes)

print("\n--- TARGET DISTRIBUTION ---")
print(df["target"].value_counts().sort_index())
