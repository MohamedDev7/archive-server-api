const express = require("express");
const incomeController = require("./../controllers/incomeController");
const router = express.Router();
router.route("/lastSn/").get(incomeController.getLastIncomeSn);
module.exports = router;
