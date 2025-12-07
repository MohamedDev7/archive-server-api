const { promisify } = require("util");
const db = require("./../connection");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const { getModel } = require("../utils/modelSelect");

exports.login = catchAsync(async (req, res, next) => {
	try {
		const UserModel = getModel(req.headers["x-year"], "UserModel");
		const PermissionModel = getModel(req.headers["x-year"], "PermissionModel");
		const user = await UserModel.findOne({
			where: { username: req.body.username },
			raw: true,
		});
		if (!user) return next(new AppError("المستخدم غير موجود", 500));
		const checkPassword = bcrypt.compareSync(req.body.password, user.password);
		if (!checkPassword) return next(new AppError("خطأ في كلمة المرور", 500));

		const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
		const { password, ...others } = user;
		const permissions = await PermissionModel.findAll({
			where: { user_id: user.id },
			raw: true,
		});
		const permissionsObject = {};
		permissions.forEach((permission) => {
			permissionsObject[permission.permission] = true;
		});

		res.status(200).json({
			token,
			status: "good",
			user: others,
			permissions: permissionsObject,
		});
	} catch (error) {
		console.log(`error`, error);
	}
});
//to be edited
exports.register = catchAsync(async (req, res, next) => {
	const checkQuery = `SELECT * FROM users WHERE username= ? OR email = ?`;
	const checkValues = [req.body.username, req.body.email];
	const checkRes = await db.query(checkQuery, checkValues);
	if (checkRes.length > 0)
		return next(new AppError("اسم المستخدم أو الايميل موجود مسبقا", 500));
	const salt = bcrypt.genSaltSync(10);
	const hashedPassword = bcrypt.hashSync(req.body.password, salt);
	const q1 =
		"INSERT INTO users (`username`,`password`,`email`,`f_name`,`l_name`,`governorate_id`,`province_id`,`role`) VALUES (?)";
	const values1 = [
		req.body.username,
		hashedPassword,
		req.body.email,
		req.body.f_name,
		req.body.l_name,
		req.body.governorate_id,
		req.body.province_id,
		req.body.role,
	];
	let queryArray = [];
	await db.beginTransactionPromise();
	const data1 = await db.query(q1, [values1]);
	req.body.stations.forEach((el) =>
		queryArray.push(
			db.query(
				`INSERT INTO user_stations (user_id,station_id) VALUES (${data1.insertId},${el})`
			)
		)
	);
	await Promise.all(queryArray);
	await db.commitPromise();
	res.status(200).json({
		state: "success",
	});
});

exports.protect = catchAsync(async (req, res, next) => {
	let token;

	if (
		req.headers.authorization &&
		req.headers.authorization.startsWith("Bearer")
	) {
		token = req.headers.authorization.split(" ")[1];
	}

	if (!token) {
		return next(new AppError("يرجى تسجيل الدخول مرة اخرى", 401));
	}

	const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

	// Find the user based on the decoded user id

	const UserModel = getModel(req.headers["x-year"], "UserModel");

	const user = await UserModel.findByPk(decoded.id);
	if (!user) {
		return next(
			new AppError("المستخدم غير موجود، يرجى تسجيل الدخول مرة أخرى", 401)
		);
	}

	// Omitting password field from the user object
	const { password, ...others } = user.toJSON();
	req.user = others;
	next();
});
// exports.restrictTo = (permission) => {
// 	return async (req, res, next) => {
// 		const q = "SELECT permission FROM permissions WHERE user_id = ?";
// 		const data = await db.query(q, [req.user.id]);
// 		const test = data.map((el) => el.permission);
// 		if (!test.includes(permission)) {
// 			return next(
// 				new AppError(
// 					"عذراً، ليس لديك الصلاحية لتنفيذ هذه العملية.الرجى التواصل مع مدير النظام"
// 				)
// 			);
// 		}
// 		next();
// 	};
// };
exports.restrictTo = (permission) => {
	return catchAsync(async (req, res, next) => {
		const PermissionModel = getModel(req.headers["x-year"], "PermissionModel");
		const permissions = await PermissionModel.findAll({
			where: {
				user_id: req.user.id,
			},
		});
		const userPermissions = permissions.map((el) => el.permission);
		if (!userPermissions.includes(permission)) {
			return next(
				new AppError(
					"عذراً، ليس لديك الصلاحية لتنفيذ هذه العملية. الرجاء التواصل مع مدير النظام",
					403
				)
			);
		}
		next();
	});
};
exports.restrictToDueType = async (req, res, next) => {
	try {
		const PermissionModel = getModel(req.headers["x-year"], "PermissionModel");
		const DueTypeModel = getModel(req.headers["x-year"], "dueType");
		const UserDuesTypeModel = getModel(req.headers["x-year"], "userDuesType");

		const permissions = await PermissionModel.findAll({
			where: {
				user_id: req.user.id,
			},
		});
		let DueTypes = [];

		if (permissions.some((el) => el.permission === "مدير النظام")) {
			DueTypes = await DueTypeModel.findAll({ raw: true });
		} else {
			DueTypes = await UserDuesTypeModel.findAll({
				where: {
					user_id: req.user.id,
				},
				include: [
					{
						model: DueTypeModel,
					},
				],
				raw: true,
			});

			DueTypes = DueTypes.map((el) => {
				return { id: el.dues_type_id, name: el["due_type.name"] };
			});
		}
		req.DueTypes = DueTypes;

		next();
	} catch (error) {
		return next(error);
	}
};
exports.restrictAccess = async (req, res, next) => {
	try {
	
		const PermissionModel = getModel(req.headers["x-year"], "PermissionModel");
		const SectionModel = getModel(req.headers["x-year"], "SectionModel");
		const CabinetModel = getModel(req.headers["x-year"], "CabinetModel");
		const ShelfModel = getModel(req.headers["x-year"], "ShelfModel");
		const FolderModel = getModel(req.headers["x-year"], "FolderModel");
		const SectionUserModel = getModel(
			req.headers["x-year"],
			"SectionUserModel"
		);
		const CabinetUserModel = getModel(
			req.headers["x-year"],
			"CabinetUserModel"
		);
		const ShelfUserModel = getModel(req.headers["x-year"], "ShelfUserModel");
		const FolderUserModel = getModel(req.headers["x-year"], "FolderUserModel");
		const UserModel = getModel(req.headers["x-year"], "UserModel");
		let sections = [];
		let cabinets = [];
		let shelves = [];
		let folders = [];
		const permissions = await PermissionModel.findAll({
			where: {
				user_id: req.user.id,
			},
		});
		if (permissions.some((el) => el.permission === "مدير النظام")) {
			const sectionsArr = await SectionModel.findAll({
				attributes: ["id"],
				raw: true,
			});
			const cabinetsArr = await CabinetModel.findAll({
				attributes: ["id"],
				raw: true,
			});
			const shelvesArr = await ShelfModel.findAll({
				attributes: ["id"],
				raw: true,
			});
			const foldersArr = await FolderModel.findAll({
				attributes: ["id"],
				raw: true,
			});
			sections = sectionsArr.map((el) => el.id);
			cabinets = cabinetsArr.map((el) => el.id);
			shelves = shelvesArr.map((el) => el.id);
			folders = foldersArr.map((el) => el.id);
		} else {
			const sectionsArr = await SectionUserModel.findAll({
				where: {
					user_id: req.user.id,
				},
				attributes: ["section_id"],
				raw: true,
			});
			const cabinetsArr = await CabinetUserModel.findAll({
				where: {
					user_id: req.user.id,
				},
				attributes: ["cabinet_id"],
				raw: true,
			});
			const shelvesArr = await ShelfUserModel.findAll({
				where: {
					user_id: req.user.id,
				},
				attributes: ["shelf_id"],
				raw: true,
			});
			const foldersArr = await FolderUserModel.findAll({
				where: {
					user_id: req.user.id,
				},
				attributes: ["folder_id"],
				raw: true,
			});
			sections = sectionsArr.map((el) => el.section_id);
			cabinets = cabinetsArr.map((el) => el.cabinet_id);
			shelves = shelvesArr.map((el) => el.shelf_id);
			folders = foldersArr.map((el) => el.folder_id);
		}
		req.sections = sections;
		req.cabinets = cabinets;
		req.shelves = shelves;
		req.folders = folders;
		next();
	} catch (error) {
		return next(error);
	}
};
