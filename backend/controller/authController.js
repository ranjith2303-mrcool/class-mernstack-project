const User = require("../models/user");
const Settings = require("../models/settings");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, age } = req.body;

    if (!name || !email || !password || age === undefined || age === "") {
      return res.status(200).json({
        success: false,
        message: "All fields (name, email, password, age) are required"
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(200).json({
        success: false,
        message: "User already exists with this email"
      });
    }

    const settings = await Settings.findOne({ key: "global" });
    if (settings && settings.allowRegistrations === false) {
      return res.status(200).json({
        success: false,
        message: "New registrations are currently paused by Admin."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const savedUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      age: Number(age),
      role: settings?.defaultUserRole || "user"
    });

    return res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        age: savedUser.age,
        role: savedUser.role
      }
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMsg = Object.values(error.errors || {})[0]?.message || error.message;
      return res.status(400).json({
        success: false,
        message: firstMsg
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(200).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(200).json({
        success: false,
        message: "No user found with this email"
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(200).json({
        success: false,
        message: "Password is wrong"
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES || "1d"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login success",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser };