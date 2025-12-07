const { Sequelize } = require("sequelize");
require("mysql2");
const sequelizeArchive = new Sequelize("archive", "root", "717252160", {
	host: "localhost",
	dialect: "mysql",
	logging: false,
});
module.exports = {
	sequelizeArchive,
};
