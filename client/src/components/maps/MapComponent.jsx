import { useState, useCallback, useRef, useEffect } from 'react'
import { GoogleMap, useLoadScript, Marker, DirectionsRenderer, Autocomplete } from '@react-google-maps/api'
import { useSelector, useDispatch } from 'react-redux'
import { setMapCenter, setMapZoom, setMapLoading } from '../../store/slices/uiSlice'
import { setPickupLocation, setDropoffLocation } from '../../store/slices/bookingSlice'
import { getCurrentLocation } from '../../utils/helpers'
import { MAP_CONFIG } from '../../utils/constants'
import LoadingSpinner from '../ui/LoadingSpinner'
import { MapPin, Navigation, X } from 'lucide-react'
import toast from 'react-hot-toast'

const libraries = ['places']

const MapComponent = ({ 
  height = '400px',
  showDirections = false,
  showLocationInputs = false,
  onLocationSelect = null,
  className = ''
}) => {
  const dispatch = useDispatch()
  const { mapCenter, mapZoom } = useSelector((state) => state.ui)
  const { pickup, dropoff } = useSelector((state) => state.booking)
  
  const [directions, setDirections] = useState(null)
  const [markers, setMarkers] = useState([])
  const [pickupInput, setPickupInput] = useState('')
  const [dropoffInput, setDropoffInput] = useState('')
  
  const mapRef = useRef(null)
  const pickupAutocompleteRef = useRef(null)
  const dropoffAutocompleteRef = useRef(null)

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
  })

  const mapOptions = {
    styles: MAP_CONFIG.STYLES,
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
  }

  const onMapLoad = useCallback((map) => {
    mapRef.current = map
    dispatch(setMapLoading(false))
  }, [dispatch])

  const onMapClick = useCallback((event) => {
    if (onLocationSelect) {
      const location = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      }
      onLocationSelect(location)
    }
  }, [onLocationSelect])

  // Get user's current location
  const handleGetCurrentLocation = async () => {
    try {
      const location = await getCurrentLocation()
      dispatch(setMapCenter(location))
      dispatch(setMapZoom(15))
      
      if (mapRef.current) {
        mapRef.current.panTo(location)
        mapRef.current.setZoom(15)
      }

      // Reverse geocode to get address
      const geocoder = new window.google.maps.Geocoder()
      geocoder.geocode({ location }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const address = results[0].formatted_address
          dispatch(setPickupLocation({
            location: address,
            coordinates: location,
          }))
          setPickupInput(address)
        }
      })

      toast.success('Current location found!')
    } catch (error) {
      console.error('Error getting current location:', error)
      toast.error('Unable to get current location')
    }
  }

  // Handle pickup location selection
  const handlePickupPlaceSelect = () => {
    const place = pickupAutocompleteRef.current.getPlace()
    if (place.geometry) {
      const location = {
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      }
      
      dispatch(setPickupLocation({
        location: place.formatted_address,
        coordinates: location,
      }))
      
      setPickupInput(place.formatted_address)
      
      if (mapRef.current) {
        mapRef.current.panTo(location)
      }
    }
  }

  // Handle dropoff location selection
  const handleDropoffPlaceSelect = () => {
    const place = dropoffAutocompleteRef.current.getPlace()
    if (place.geometry) {
      const location = {
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      }
      
      dispatch(setDropoffLocation({
        location: place.formatted_address,
        coordinates: location,
      }))
      
      setDropoffInput(place.formatted_address)
      
      if (mapRef.current) {
        mapRef.current.panTo(location)
      }
    }
  }

  // Calculate and display directions
  useEffect(() => {
    if (showDirections && pickup.coordinates && dropoff.coordinates && window.google) {
      const directionsService = new window.google.maps.DirectionsService()
      
      directionsService.route(
        {
          origin: pickup.coordinates,
          destination: dropoff.coordinates,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK') {
            setDirections(result)
          } else {
            console.error('Directions request failed:', status)
            toast.error('Unable to calculate route')
          }
        }
      )
    }
  }, [pickup.coordinates, dropoff.coordinates, showDirections])

  // Update markers based on pickup and dropoff locations
  useEffect(() => {
    const newMarkers = []
    
    if (pickup.coordinates) {
      newMarkers.push({
        id: 'pickup',
        position: pickup.coordinates,
        icon: {
          path: window.google?.maps?.SymbolPath?.CIRCLE,
          scale: 8,
          fillColor: '#10B981',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
        title: 'Pickup Location',
      })
    }
    
    if (dropoff.coordinates) {
      newMarkers.push({
        id: 'dropoff',
        position: dropoff.coordinates,
        icon: {
          path: window.google?.maps?.SymbolPath?.CIRCLE,
          scale: 8,
          fillColor: '#EF4444',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
        title: 'Dropoff Location',
      })
    }
    
    setMarkers(newMarkers)
  }, [pickup.coordinates, dropoff.coordinates])

  if (loadError) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`} style={{ height }}>
        <div className="text-center">
          <p className="text-red-600 font-medium">Error loading maps</p>
          <p className="text-gray-500 text-sm">Please check your internet connection</p>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`} style={{ height }}>
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-2 text-gray-600">Loading maps...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {/* Location Input Fields */}
      {showLocationInputs && (
        <div className="absolute top-4 left-4 right-4 z-10 space-y-2">
          <div className="relative">
            <Autocomplete
              onLoad={(autocomplete) => (pickupAutocompleteRef.current = autocomplete)}
              onPlaceChanged={handlePickupPlaceSelect}
            >
              <input
                type="text"
                placeholder="Enter pickup location"
                value={pickupInput}
                onChange={(e) => setPickupInput(e.target.value)}
                className="w-full px-4 py-3 bg-white rounded-lg shadow-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </Autocomplete>
            <button
              onClick={handleGetCurrentLocation}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-primary-600 hover:text-primary-700"
              title="Use current location"
            >
              <Navigation className="h-5 w-5" />
            </button>
          </div>
          
          <div className="relative">
            <Autocomplete
              onLoad={(autocomplete) => (dropoffAutocompleteRef.current = autocomplete)}
              onPlaceChanged={handleDropoffPlaceSelect}
            >
              <input
                type="text"
                placeholder="Enter destination"
                value={dropoffInput}
                onChange={(e) => setDropoffInput(e.target.value)}
                className="w-full px-4 py-3 bg-white rounded-lg shadow-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </Autocomplete>
            <MapPin className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </div>
      )}

      {/* Google Map */}
      <GoogleMap
        mapContainerStyle={{ width: '100%', height }}
        center={mapCenter}
        zoom={mapZoom}
        options={mapOptions}
        onLoad={onMapLoad}
        onClick={onMapClick}
      >
        {/* Markers */}
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={marker.position}
            icon={marker.icon}
            title={marker.title}
          />
        ))}

        {/* Directions */}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: '#F97316',
                strokeWeight: 4,
                strokeOpacity: 0.8,
              },
            }}
          />
        )}
      </GoogleMap>
    </div>
  )
}

export default MapComponent
