import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-primary-500 mb-4">404</h1>
          <div className="text-6xl mb-4">🚖💨</div>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Oops! This route doesn't exist
        </h2>
        
        <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
          Looks like this page took a wrong turn. Let's get you back on track!
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="btn-primary flex items-center justify-center"
          >
            <Home className="h-5 w-5 mr-2" />
            Go Home
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="btn-outline flex items-center justify-center"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Go Back
          </button>
        </div>
        
        <div className="mt-12 text-sm text-gray-500">
          <p>Need help? <a href="mailto:support@taxigo.com" className="text-primary-600 hover:text-primary-700">Contact Support</a></p>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage
