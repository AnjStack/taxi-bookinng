import { GoogleLogin } from '@react-oauth/google'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { handleGoogleLoginSuccess, handleGoogleLoginError } from '../../services/googleAuth'
import { loginSuccess } from '../../store/slices/userSlice'

const GoogleLoginButton = ({ 
  onSuccess, 
  onError, 
  text = "Sign in with Google",
  width = "100%",
  size = "large",
  className = ""
}) => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const handleSuccess = async (credentialResponse) => {
    try {
      // Show loading toast
      const loadingToast = toast.loading('Signing in with Google...')
      
      // Process Google login
      const result = await handleGoogleLoginSuccess(credentialResponse)
      
      // Dismiss loading toast
      toast.dismiss(loadingToast)
      
      if (result.success) {
        // Update Redux store
        dispatch(loginSuccess({
          user: result.user,
          token: result.token
        }))
        
        // Show success message
        toast.success(`Welcome back, ${result.user.firstName}!`, {
          duration: 4000,
          icon: '👋'
        })
        
        // Call custom success handler if provided
        if (onSuccess) {
          onSuccess(result)
        } else {
          // Default navigation
          navigate('/', { replace: true })
        }
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      console.error('Google login failed:', error)
      toast.error(error.message || 'Google login failed. Please try again.')
      
      if (onError) {
        onError(error)
      }
    }
  }

  const handleError = (error) => {
    console.error('Google login error:', error)
    const result = handleGoogleLoginError(error)
    toast.error(result.error)
    
    if (onError) {
      onError(error)
    }
  }

  return (
    <div className={`google-login-wrapper ${className}`}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        text={text}
        width={width}
        size={size}
        theme="outline"
        shape="rectangular"
        logo_alignment="left"
        useOneTap={false}
      />
    </div>
  )
}

export default GoogleLoginButton
