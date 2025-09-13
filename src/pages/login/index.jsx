import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

function LoginPage() {
  const navigate = useNavigate()
  const [formState, setFormState] = useState({ email: '', password: '' })
  const [formErrors, setFormErrors] = useState({})
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleInputChange = ({ target: { name, value } }) => {
    setFormState(prev => ({ ...prev, [name]: value }))
    if (formSubmitted) {
      if (name === 'email' && !value.includes('@')) {
        setFormErrors(prev => ({ ...prev, email: 'Email non valida' }))
      } else if (name === 'password' && value.length < 8) {
        setFormErrors(prev => ({ ...prev, password: 'Password troppo corta' }))
      } else {
        setFormErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors[name]
          return newErrors
        })
      }
    }
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setFormSubmitted(true)

    const errors = {}
    if (!formState.email.includes('@')) errors.email = 'Email non valida'
    if (formState.password.length < 8) errors.password = 'Password troppo corta'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      setMessage('Correggi gli errori nel form')
      return
    }

    setMessage('')
    setIsLoading(true)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: formState.email,
        password: formState.password,
      })

      if (signInError) {
        setMessage('Errore durante il login: ' + signInError.message)
      } else {
        setMessage('Login effettuato con successo! 👍🏻')
        await new Promise(resolve => setTimeout(resolve, 1000))
        navigate('/')
      }
    } catch (err) {
      setMessage('Errore durante il login: ' + err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
      <div className="w-full max-w-md bg-gray-900 rounded-2xl shadow-2xl p-10 text-gray-300">
        <div className="text-center mb-6">
          <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Login
          </h2>
        </div>

        {message && (
          <p className={`mb-6 text-center text-sm ${message.includes('successo') ? 'text-green-400' : 'text-red-400'}`}>
            {message}
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-6" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-semibold mb-2">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formState.email}
              onChange={handleInputChange}
              disabled={isLoading}
              placeholder="Inserisci la tua email"
              className={`w-full rounded-lg px-4 py-3 placeholder-gray-500 bg-gray-800 border focus:outline-none focus:ring-4 focus:ring-blue-500 focus:border-transparent transition text-gray-200 ${formErrors.email ? 'border-purple-600 focus:ring-purple-500' : 'border-gray-600'
                }`}
              aria-invalid={!!formErrors.email}
              aria-describedby="email-error"
            />
            {formErrors.email && (
              <p id="email-error" className="mt-1 text-sm text-purple-400">
                {formErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold mb-2">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formState.password}
              onChange={handleInputChange}
              disabled={isLoading}
              placeholder="Inserisci la tua password"
              className={`w-full rounded-lg px-4 py-3 placeholder-gray-500 bg-gray-800 border focus:outline-none focus:ring-4 focus:ring-purple-500 focus:border-transparent transition text-gray-200 ${formErrors.password ? 'border-purple-600 focus:ring-purple-500' : 'border-gray-600'
                }`}
              aria-invalid={!!formErrors.password}
              aria-describedby="password-error"
            />
            {formErrors.password && (
              <p id="password-error" className="mt-1 text-sm text-purple-400">
                {formErrors.password}
              </p>
            )}
          </div>

          <div className="text-sm">
            Non hai un account?{' '}
            <Link to="/register" className="text-blue-400 hover:underline">
              Registrati
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg py-3 text-white font-bold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex justify-center items-center space-x-3">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Accesso in corso...</span>
              </div>
            ) : (
              'Accedi'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
