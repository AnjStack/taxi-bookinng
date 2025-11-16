const Vehicle = require('../models/Vehicle')

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Public
const getVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.getAvailableVehicles()

    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    })
  } catch (error) {
    console.error('Get vehicles error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching vehicles',
    })
  }
}

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
// @access  Public
const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found',
      })
    }

    res.status(200).json({
      success: true,
      data: vehicle,
    })
  } catch (error) {
    console.error('Get vehicle error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching vehicle',
    })
  }
}

module.exports = {
  getVehicles,
  getVehicleById,
}
