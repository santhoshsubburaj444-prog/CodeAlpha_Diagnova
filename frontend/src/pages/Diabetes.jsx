
import { useState } from 'react'

function Diabetes() {
  const initialData = {
    pregnancies: '',
    glucose: '',
    bloodPressure: '',
    skinThickness: '',
    insulin: '',
    bmi: '',
    diabetesPedigree: '',
    age: ''
  }

  const [formData, setFormData] = useState(initialData)
  const [message, setMessage] = useState('')
  const [predictionResult, setPredictionResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const fields = [
    { name: 'pregnancies', label: 'Number of Pregnancies', type: 'number', min: 0, max: 20 },
    { name: 'glucose', label: 'Glucose Level (mg/dL)', type: 'number', min: 0, max: 300 },
    { name: 'bloodPressure', label: 'Blood Pressure (mm Hg)', type: 'number', min: 0, max: 200 },
    { name: 'skinThickness', label: 'Skin Thickness (mm)', type: 'number', min: 0, max: 100 },
    { name: 'insulin', label: 'Insulin Level (mu U/ml)', type: 'number', min: 0, max: 1000 },
    { name: 'bmi', label: 'Body Mass Index (BMI)', type: 'number', min: 0, max: 100, step: '0.1' },
    { name: 'diabetesPedigree', label: 'Diabetes Pedigree Function', type: 'number', min: 0, max: 3, step: '0.001' },
    { name: 'age', label: 'Age (years)', type: 'number', min: 1, max: 120 }
  ]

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

    if (Object.values(formData).some((value) => value === '')) {
      setMessage('Please complete all eight fields.')
      return
    }

    const requestData = {
      Pregnancies: Number(formData.pregnancies),
      Glucose: Number(formData.glucose),
      BloodPressure: Number(formData.bloodPressure),
      SkinThickness: Number(formData.skinThickness),
      Insulin: Number(formData.insulin),
      BMI: Number(formData.bmi),
      DiabetesPedigreeFunction: Number(formData.diabetesPedigree),
      Age: Number(formData.age)
    }

    if (Object.values(requestData).some((value) => !Number.isFinite(value))) {
      setMessage('Please enter valid numeric values.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/diabetes/predict',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(requestData)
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

  return (
    <div className="prediction-page">

      <div className="prediction-header">
        <div>
          <p className="page-tag">DISEASE PREDICTION</p>
          <h1>🩸 Diabetes Prediction</h1>
          <p>
            Enter patient health information to prepare a
            diabetes model prediction.
          </p>
        </div>

        <div className="medical-icon">🩺</div>
      </div>

      <form className="prediction-form" onSubmit={handleSubmit}>

        <div className="form-heading">
          <h2>Patient Information</h2>
          <p>Enter all eight medical parameters.</p>
        </div>

        <div className="form-grid">
          {fields.map((field) => (
            <div className="form-group" key={field.name}>
              <label htmlFor={field.name}>
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                placeholder={`Enter ${field.label}`}
                value={formData[field.name]}
                onChange={handleChange}
                min={field.min}
                max={field.max}
                step={field.step || '1'}
                required
              />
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
            <h3>Diabetes Model Result</h3>

            <p>{predictionResult.result}</p>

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
            {loading ? 'Processing...' : 'Predict Diabetes →'}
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
        This is an educational machine learning project,
        not a medical diagnostic tool. Consult a qualified
        healthcare professional for medical advice.
      </div>

    </div>
  )
}

export default Diabetes
