const express = require("express");
const ShelfController = require("./../controllers/shelfController");
const router = express.Router();
router
	.route("")
	.get(ShelfController.getAllShelves)
	.post(ShelfController.addShelf);
router
	.route("/:id")
	.get(ShelfController.getShelf)
	.patch(ShelfController.updateShelf)
	.delete(ShelfController.deleteShelf);

module.exports = router;
