// const { DataTypes } = require("sequelize");
// const sequelize = require("./../connection");
// const PermissionModel = sequelize.define(
// 	"permission",
// 	{
// 		// Model attributes are defined here
// 		user_id: {
// 			type: DataTypes.INTEGER,
// 			allowNull: false,
// 		},
// 		permission: {
// 			type: DataTypes.STRING,
// 			allowNull: false,
// 		},
// 	},
// 	{ timestamps: false }
// );
// module.exports = PermissionModel;
const { DataTypes } = require("sequelize");

function defineCabinetUserModel(sequelize) {
	return sequelize.define(
		"cabinet_user",
		{
			user_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			cabinet_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
		},
		{
			timestamps: false,

			underscored: true,
		}
	);
}

module.exports = defineCabinetUserModel;
