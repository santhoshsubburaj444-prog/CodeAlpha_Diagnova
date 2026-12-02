
import { useState } from 'react'
import { predictBreastCancer } from '../services/api'

const fields = [
  'radius',
  'texture',
  'perimeter',
  'area',
  'smoothness',
  'compactness',
  'concavity',
  'concave points',
  'symmetry',
  'fractal dimension'
]

const featureTypes = ['mean', 'se', 'worst']

const medicalFields = featureTypes.flatMap((type) =>
  fields.map((feature) => {
    const key = `${type}_${feature.replaceAll(' ', '_')}`

    return {
      name: key,
      label: `${type.toUpperCase()} ${feature.replace(/\b\w/g, (letter) => letter.toUpperCase())}`,
    }
  })
)

const sampleData = {
  mean_radius: 17.99,
  mean_texture: 10.38,
  mean_perimeter: 122.8,
  mean_area: 1001.0,
  mean_smoothness: 0.1184,
  mean_compactness: 0.2776,
  mean_concavity: 0.3001,
  mean_concave_points: 0.1471,
  mean_symmetry: 0.2419,
  mean_fractal_dimension: 0.07871,
  se_radius: 1.095,
  se_texture: 0.9053,
  se_perimeter: 8.589,
  se_area: 153.4,
  se_smoothness: 0.006399,
  se_compactness: 0.04904,
  se_concavity: 0.05373,
  se_concave_points: 0.01587,
  se_symmetry: 0.03003,
  se_fractal_dimension: 0.006193,
  worst_radius: 25.38,
  worst_texture: 17.33,
  worst_perimeter: 184.6,
  worst_area: 2019.0,
  worst_smoothness: 0.1622,
  worst_compactness: 0.6656,
  worst_concavity: 0.7119,
  worst_concave_points: 0.2654,
  worst_symmetry: 0.4601,
  worst_fractal_dimension: 0.1189
}

function BreastCancer() {
  const initialData = Object.fromEntries(
    medicalFields.map((field) => [field.name, ''])
  )

  const [formData, setFormData] = useState(initialData)
  const [message, setMessage] = useState('')
  const [predictionResult, setPredictionResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value,
    })

    setMessage('')
    setPredictionResult(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setIsLoading(true)
    setMessage('')
    setPredictionResult(null)

    try {
      const numericData = Object.fromEntries(
        medicalFields.map((field) => [
          field.name,
          Number(formData[field.name])
        ])
      )

      const result = await predictBreastCancer(numericData)

      setPredictionResult(result)

    } catch (error) {
      setMessage(error.message || 'Prediction failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setFormData(initialData)
    setMessage('')
    setPredictionResult(null)
    setIsLoading(false)
  }
  const handleLoadSample = () => {
  setFormData(
    Object.fromEntries(
      Object.entries(sampleData).map(([key, value]) => [
        key,
        String(value)
      ])
    )
  )
  setMessage('')
  setPredictionResult(null)
}

  return (
    <div className="prediction-page">

      <div className="prediction-header">
        <div>
          <p className="page-tag">DISEASE PREDICTION</p>
          <h1>🔬 Breast Cancer Prediction</h1>
          <p>
            Enter tumor measurements to generate a machine
            learning classification.
          </p>
        </div>

        <div className="medical-icon">🧬</div>
      </div>

      <form className="prediction-form" onSubmit={handleSubmit}>

        <div className="form-heading">
          <h2>Tumor Measurements</h2>
          <p>
            Enter all 30 numerical measurements from the
            diagnostic dataset.
          </p>
        </div>

        <div className="form-grid">

          {medicalFields.map((field) => (
            <div className="form-group" key={field.name}>
              <label htmlFor={field.name}>
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type="number"
                step="any"
                min="0"
                placeholder={`Enter ${field.label}`}
                value={formData[field.name]}
                onChange={handleChange}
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
            <h2>Prediction Result</h2>

            <h3>{predictionResult.result}</h3>

            <p>
              Malignant probability: {
                (predictionResult.class_probabilities.malignant * 100).toFixed(2)
              }%
            </p>

            <p>
              Benign probability: {
                (predictionResult.class_probabilities.benign * 100).toFixed(2)
              }%
            </p>

            <p>{predictionResult.disclaimer}</p>
          </div>
        )}

        <div className="form-buttons">
          <button
  type="button"
  className="reset-button"
  onClick={handleLoadSample}
>
  Load Sample Data
</button>

          <button
            type="submit"
            className="predict-button"
            disabled={isLoading}
          >
            {isLoading ? 'Predicting...' : 'Predict Breast Cancer →'}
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
        project and does not provide a medical diagnosis.
        Consult a qualified healthcare professional for
        medical advice.
      </div>

    </div>
  )
}

export default BreastCancer
