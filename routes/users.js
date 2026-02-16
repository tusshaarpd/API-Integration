const express = require("express");
const userController = require("../controllers/userController");
const auth = require("../middleware/auth");

const router = express.Router();

// GET routes
router.get("/", userController.getAllUsers);
router.get("/:id", userController.getUserById);

// POST route (requires authentication)
router.post("/", auth, userController.createUser);

// PUT route (requires authentication)
router.put("/:id", auth, userController.updateUser);

// DELETE route (requires authentication)
router.delete("/:id", auth, userController.deleteUser);

module.exports = router;
