
import { useState } from 'react'

function HeartDisease() {
  const initialData = {
    age: '',
    sex: '',
    cp: '',
    trestbps: '',
    chol: '',
    fbs: '',
    restecg: '',
    thalach: '',
    exang: '',
    oldpeak: '',
    slope: '',
    ca: '',
    thal: ''
  }

  const [formData, setFormData] = useState(initialData)
  const [message, setMessage] = useState('')
  const [predictionResult, setPredictionResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))

    setMessage('')
    setPredictionResult(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setPredictionResult(null)

    const emptyField = Object.values(formData).some(
      (value) => value === ''
    )

    if (emptyField) {
      setMessage('Please complete all fields.')
      return
    }

    const numericData = Object.fromEntries(
      Object.entries(formData).map(([key, value]) => [
        key,
        Number(value)
      ])
    )

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/heart/predict',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(numericData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Prediction request failed.')
      }

      setPredictionResult(data)
    } catch (error) {
      setMessage(
        error.message || 'Unable to connect to the prediction server.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData(initialData)
    setMessage('')
    setPredictionResult(null)
    setLoading(false)
  }

  const fields = [
    {
      label: 'Age',
      name: 'age',
      type: 'number',
      placeholder: 'Enter age',
      min: 1,
      max: 120
    },
    {
      label: 'Resting Blood Pressure (mm Hg)',
      name: 'trestbps',
      type: 'number',
      placeholder: 'e.g. 120',
      min: 50,
      max: 250
    },
    {
      label: 'Cholesterol (mg/dl)',
      name: 'chol',
      type: 'number',
      placeholder: 'e.g. 200',
      min: 0,
      max: 700
    },
    {
      label: 'Maximum Heart Rate',
      name: 'thalach',
      type: 'number',
      placeholder: 'e.g. 150',
      min: 50,
      max: 250
    },
    {
      label: 'ST Depression (Oldpeak)',
      name: 'oldpeak',
      type: 'number',
      placeholder: 'e.g. 1.0',
      min: 0,
      max: 10,
      step: '0.1'
    }
  ]

  const dropdowns = [
    {
      label: 'Sex',
      name: 'sex',
      options: [
        ['0', 'Female (0)'],
        ['1', 'Male (1)']
      ]
    },
    {
      label: 'Chest Pain Type',
      name: 'cp',
      options: [
        ['1', 'Typical Angina (1)'],
        ['2', 'Atypical Angina (2)'],
        ['3', 'Non-Anginal Pain (3)'],
        ['4', 'Asymptomatic (4)']
      ]
    },
    {
      label: 'Fasting Blood Sugar',
      name: 'fbs',
      options: [
        ['0', 'Below or equal to 120 mg/dl (0)'],
        ['1', 'Above 120 mg/dl (1)']
      ]
    },
    {
      label: 'Resting ECG',
      name: 'restecg',
      options: [
        ['0', 'Normal (0)'],
        ['1', 'ST-T Wave Abnormality (1)'],
        ['2', 'Left Ventricular Hypertrophy (2)']
      ]
    },
    {
      label: 'Exercise-Induced Angina',
      name: 'exang',
      options: [
        ['0', 'No (0)'],
        ['1', 'Yes (1)']
      ]
    },
    {
      label: 'ST Segment Slope',
      name: 'slope',
      options: [
        ['1', 'Upsloping (1)'],
        ['2', 'Flat (2)'],
        ['3', 'Downsloping (3)']
      ]
    },
    {
      label: 'Number of Major Vessels (CA)',
      name: 'ca',
      options: [
        ['0', '0 vessels'],
        ['1', '1 vessel'],
        ['2', '2 vessels'],
        ['3', '3 vessels']
      ]
    },
    {
      label: 'Thalassemia (Thal)',
      name: 'thal',
      options: [
        ['3', 'Normal (3)'],
        ['6', 'Fixed Defect (6)'],
        ['7', 'Reversible Defect (7)']
      ]
    }
  ]

  return (
    <div className="prediction-page">

      <div className="prediction-header">
        <div>
          <p className="page-tag">DISEASE PREDICTION</p>
          <h1>❤️ Heart Disease Prediction</h1>
          <p>
            Enter the patient's medical information to prepare
            a heart disease risk prediction.
          </p>
        </div>

        <div className="medical-icon">🫀</div>
      </div>

      <form onSubmit={handleSubmit} className="prediction-form">

        <div className="form-heading">
          <h2>Patient Information</h2>
          <p>All fields are required.</p>
        </div>

        <div className="form-grid">

          {fields.map((field) => (
            <div className="form-group" key={field.name}>
              <label htmlFor={field.name}>
                {field.label}
              </label>

              <input
                id={field.name}
                type={field.type}
                name={field.name}
                placeholder={field.placeholder}
                value={formData[field.name]}
                onChange={handleChange}
                min={field.min}
                max={field.max}
                step={field.step || '1'}
                required
              />
            </div>
          ))}

          {dropdowns.map((field) => (
            <div className="form-group" key={field.name}>
              <label htmlFor={field.name}>
                {field.label}
              </label>

              <select
                id={field.name}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                required
              >
                <option value="">Select an option</option>

                {field.options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ))}

        </div>

        {message && (
          <div className="form-message" role="alert">
            {message}
          </div>
        )}

        {predictionResult && (
          <div className="form-message" role="status">
            <h3>Heart Disease Model Result</h3>

            <p>
              {predictionResult.result}
            </p>

            <p>
              Class 0 probability: {
                (predictionResult.class_probabilities.class_0 * 100).toFixed(2)
              }%
            </p>

            <p>
              Class 1 probability: {
                (predictionResult.class_probabilities.class_1 * 100).toFixed(2)
              }%
            </p>

            <small>{predictionResult.disclaimer}</small>
          </div>
        )}

        <div className="form-buttons">
          <button
            type="submit"
            className="predict-button"
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Predict Heart Disease →'}
          </button>

          <button
            type="button"
            className="reset-button"
            onClick={handleReset}
          >
            Reset Form
          </button>
        </div>

      </form>

      <div className="medical-disclaimer">
        <strong>Medical Disclaimer:</strong>
        This application is an educational machine learning
        project and does not provide medical diagnosis.
        Consult a qualified healthcare professional for
        medical advice.
      </div>

    </div>
  )
}

export default HeartDisease
