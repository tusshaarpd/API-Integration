// In-memory database (replace with MongoDB in production)
let users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15")
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    createdAt: new Date("2024-01-16"),
    updatedAt: new Date("2024-01-16")
  }
];

let nextId = 3;

// GET all users with pagination
exports.getAllUsers = (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    if (page < 1 || limit < 1) {
      return res.status(400).json({ error: "Page and limit must be positive" });
    }

    const startIndex = (page - 1) * limit;
    const paginatedUsers = users.slice(startIndex, startIndex + limit);

    res.status(200).json({
      data: paginatedUsers,
      pagination: {
        total: users.length,
        page,
        limit,
        pages: Math.ceil(users.length / limit),
        hasNext: page * limit < users.length,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET single user by ID
exports.getUserById = (req, res) => {
  try {
    const { id } = req.params;
    const user = users.find(u => u.id === parseInt(id));

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// CREATE new user
exports.createUser = (req, res) => {
  try {
    const { name, email } = req.body;

    // Validation
    if (!name || !email) {
      return res.status(400).json({
        error: "Name and email are required",
        received: { name, email }
      });
    }

    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({ error: "Name must be a non-empty string" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const newUser = {
      id: nextId++,
      name: name.trim(),
      email: email.toLowerCase(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    users.push(newUser);

    res.status(201).json({
      message: "User created successfully",
      data: newUser
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE user
exports.updateUser = (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const user = users.find(u => u.id === parseInt(id));

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Validate if updating
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({ error: "Name must be a non-empty string" });
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      // Check if email exists for other users
      if (users.some(u => u.id !== user.id && u.email.toLowerCase() === email.toLowerCase())) {
        return res.status(409).json({ error: "Email already exists" });
      }

      user.email = email.toLowerCase();
    }

    user.updatedAt = new Date();

    res.status(200).json({
      message: "User updated successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE user
exports.deleteUser = (req, res) => {
  try {
    const { id } = req.params;
    const index = users.findIndex(u => u.id === parseInt(id));

    if (index === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const deletedUser = users.splice(index, 1);

    res.status(200).json({
      message: "User deleted successfully",
      data: deletedUser[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
