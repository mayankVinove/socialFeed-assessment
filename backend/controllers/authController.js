const authService = require('../services/authService');
const { logError } = require('../utils/logger');

//Register user
exports.register = async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, username, email and password are required'
      });
    }

    const result = await authService.register(username, email, password, fullName);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result
    });

  } catch (error) {
    logError(error, req);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

//Login user
 
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/username and password'
      });
    }

    const result = await authService.login(email, password);

    res.json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    logError(error, req);
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
};

//Get current user

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await authService.getUserById(req.userId);

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logError(error, req);
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

//Logout (client-side removes token)

exports.logout = async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};