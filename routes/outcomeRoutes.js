const express = require("express");
const outcomeController = require("./../controllers/outcomeController");
const router = express.Router();
router.route("/lastSn/").get(outcomeController.getLastOutcomeSn);

module.exports = router;
