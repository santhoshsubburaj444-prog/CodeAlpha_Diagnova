
import joblib
import pandas as pd

from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

# Load Wisconsin Breast Cancer dataset
dataset = load_breast_cancer()

fields = [
    "radius", "texture", "perimeter", "area",
    "smoothness", "compactness", "concavity",
    "concave points", "symmetry", "fractal dimension"
]

# Match the 30 frontend field names and order
FEATURES = [
    f"{kind}_{field.replace(' ', '_')}"
    for kind in ["mean", "se", "worst"]
    for field in fields
]

# Rename dataset columns to match frontend
rename_map = {}

for field in fields:
    key = field.replace(" ", "_")
    rename_map[f"mean {field}"] = f"mean_{key}"
    rename_map[f"{field} error"] = f"se_{key}"
    rename_map[f"worst {field}"] = f"worst_{key}"

X = pd.DataFrame(
    dataset.data,
    columns=dataset.feature_names
).rename(columns=rename_map)

X = X[FEATURES]
y = dataset.target

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Create ML pipeline
model = Pipeline([
    ("scaler", StandardScaler()),
    ("classifier", LogisticRegression(max_iter=5000))
])

# Train model
model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("Breast Cancer Model Training Completed!")
print("Accuracy:", round(accuracy * 100, 2), "%")
print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    target_names=dataset.target_names
))

# Save trained model
joblib.dump(model, "breast_cancer_model.pkl")

print("\nModel saved as breast_cancer_model.pkl")
