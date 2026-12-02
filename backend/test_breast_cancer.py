
from sklearn.datasets import load_breast_cancer
import json

dataset = load_breast_cancer()

fields = [
    "radius", "texture", "perimeter", "area",
    "smoothness", "compactness", "concavity",
    "concave points", "symmetry", "fractal dimension"
]

data = {}

for kind in ["mean", "se", "worst"]:

    for field in fields:

        if kind == "mean":
            dataset_name = f"mean {field}"

        elif kind == "se":
            dataset_name = f"{field} error"

        else:
            dataset_name = f"worst {field}"

        frontend_name = (
            f"{kind}_{field.replace(' ', '_')}"
        )

        index = list(dataset.feature_names).index(dataset_name)

        data[frontend_name] = round(
            float(dataset.data[0][index]), 6
        )

with open("breast_cancer_sample.json", "w") as file:
    json.dump(data, file, indent=4)

print("30 sample values generated successfully!")
print("File: breast_cancer_sample.json")

print(
    "Original dataset class:",
    dataset.target_names[dataset.target[0]]
)
