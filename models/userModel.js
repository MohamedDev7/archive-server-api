const { DataTypes } = require("sequelize");

function defineUserModel(
	sequelize,
	PermissionModel,
	SectionUserModel,
	CabinetUserModel,
	ShelfUserModel,
	FolderUserModel
) {
	const UserModel = sequelize.define(
		"user",
		{
			username: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			password: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			first_name: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			last_name: {
				type: DataTypes.STRING,
				allowNull: true,
			},
		},
		{
			timestamps: false,
			underscored: true,
		}
	);
	if (PermissionModel) {
		UserModel.hasMany(PermissionModel, { foreignKey: "user_id" });
	}
	if (SectionUserModel) {
		UserModel.hasMany(SectionUserModel, { foreignKey: "user_id" });
	}
	if (CabinetUserModel) {
		UserModel.hasMany(CabinetUserModel, { foreignKey: "user_id" });
	}
	if (ShelfUserModel) {
		UserModel.hasMany(ShelfUserModel, { foreignKey: "user_id" });
	}
	if (FolderUserModel) {
		UserModel.hasMany(FolderUserModel, { foreignKey: "user_id" });
	}

	return UserModel;
}

module.exports = defineUserModel;
