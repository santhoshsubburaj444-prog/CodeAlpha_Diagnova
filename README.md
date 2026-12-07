# Diagnova – Intelligent Disease Prediction System

Diagnova is a machine learning-based disease prediction system designed to help users explore preliminary predictions for three major health conditions: Heart Disease, Diabetes, and Breast Cancer.

The application provides a user-friendly dashboard with secure login and registration functionality, allowing users to access the available prediction modules.

## Features

- **User Authentication:** Secure user registration and login.
- **Heart Disease Prediction:** Predicts the possibility of heart disease using user-provided health parameters.
- **Diabetes Prediction:** Estimates diabetes risk based on medical input values.
- **Breast Cancer Prediction:** Provides a prediction based on relevant diagnostic features.
- **Interactive Dashboard:** Clean and user-friendly interface.
- **Backend Integration:** React frontend connected to a Flask backend.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- Flask
- Flask-CORS
- SQLite

### Machine Learning
- Scikit-learn
- Pickle

## Project Structure

```text
Diagnova/
├── frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
└── backend/
    ├── app.py
    ├── heart_disease_model.pkl
    ├── diabetes_model.pkl
    └── breast_cancer_model.pkl
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Disease-Prediction-System
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python app.py
```

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal to access Diagnova.

## Important Note

Diagnova is an educational machine learning project developed as part of the CodeAlpha internship. Its predictions are not a substitute for professional medical diagnosis or advice.

## Project Information

- **Project Name:** Diagnova
- **Domain:** Machine Learning
- **Internship:** CodeAlpha
- **Project Type:** Disease Prediction System

---

Developed as part of the CodeAlpha Machine Learning Internship.
