const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { logError } = require('../utils/logger');

class AuthService {

    generateToken(userId) {
        return jwt.sign(
            { id: userId },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );
    }

    async register(username, email, password, fullName) {
        try {
            // Check if user already exists
            const existingUser = await User.findOne({
                where: {
                    [require('sequelize').Op.or]: [{ email }, { username }]
                }
            });

            if (existingUser) {
                if (existingUser.email === email) {
                    throw new Error('Email already registered');
                }
                if (existingUser.username === username) {
                    throw new Error('Username already taken');
                }
            }

            // Create user
            const user = await User.create({
                username,
                email,
                password,
                fullName
            });

            // Generate token
            const token = this.generateToken(user.id);

            return {
                user: user.toJSON(),
                token
            };
        } catch (error) {
            await logError(error);
            throw error;
        }
    }

    //Login user

    async login(email, password) {
        try {
            // Find user by email or username
            const user = await User.findOne({
                where: {
                    [require('sequelize').Op.or]: [
                        { email: email },
                        { username: email }
                    ]
                }
            });

            if (!user) {
                throw new Error('Invalid credentials');
            }

            // Check password
            const isPasswordValid = await user.comparePassword(password);

            if (!isPasswordValid) {
                throw new Error('Invalid credentials');
            }

            // Generate token
            const token = this.generateToken(user.id);

            return {
                user: user.toJSON(),
                token
            };
        } catch (error) {
            await logError(error);
            throw error;
        }
    }

    //Get user by ID
     
    async getUserById(userId) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }
            return user.toJSON();
        } catch (error) {
            await logError(error);
            throw error;
        }
    }

    
    //Verify JWT token
     
    verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw new Error('Invalid token');
        }
    }
}

module.exports = new AuthService();