// dbSelectController.js
const { sequelizeArchive } = require("../connection");

// Middleware to select Sequelize instance per request
exports.selectDbMiddleware = (req, res, next) => {
	const year = req.headers["x-year"] || req.query.year || null;
	req.db = sequelizeArchive;
	next();
};
