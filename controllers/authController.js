const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// Simulated database (replace with MongoDB in production)
let registeredUsers = [
  {
    id: 1,
    email: "demo@example.com",
    password: "$2b$10$EixZaYVK1fsbw1ZfbX3OzeIvMYvqF1f8xGhDfx8ckzPYZZEADp4bq", // password: "demo123"
    createdAt: new Date("2024-01-15")
  }
];

let nextUserId = 2;

// REGISTER new user
exports.register = async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        error: "Passwords do not match"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters"
      });
    }

    // Check if email exists
    if (registeredUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(409).json({
        error: "Email already registered"
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      id: nextUserId++,
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date()
    };

    registeredUsers.push(newUser);

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: newUser.id,
        email: newUser.email
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Registration failed", details: error.message });
  }
};

// LOGIN user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    // Find user
    const user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password"
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Invalid email or password"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: "user"
      },
      process.env.JWT_SECRET || "your_secret_key",
      {
        expiresIn: process.env.JWT_EXPIRE || "7d"
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Login failed", details: error.message });
  }
};
