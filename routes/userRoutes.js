const express = require("express");

const usersController = require("./../controllers/usersController");
const authController = require("../controllers/authController");
const router = express.Router();

router.route("").get(usersController.getAllUsers).post(usersController.addUser);

router
	.route("/:id")
	.get(authController.restrictTo("مدير النظام"), usersController.getUser)
	.patch(authController.restrictTo("مدير النظام"), usersController.updateUser)
	.delete(authController.restrictTo("مدير النظام"), usersController.deleteUser);
router.route("/username/:id").get(usersController.getUsername);

module.exports = router;
