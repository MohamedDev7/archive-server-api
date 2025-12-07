const express = require("express");
const FolderController = require("./../controllers/folderController");
const router = express.Router();
router
	.route("")
	.get(FolderController.getAllFolders)
	.post(FolderController.addFolder);
router
	.route("/:id")
	.get(FolderController.getFolder)
	.patch(FolderController.updateFolder)
	.delete(FolderController.deleteFolder);

module.exports = router;
