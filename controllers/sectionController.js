const { Op } = require("sequelize");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const { getModel } = require("../utils/modelSelect");

exports.getAllSections = catchAsync(async (req, res, next) => {
	const SectionModel = getModel(req.headers["x-year"], "SectionModel");
	const sections = req.sections;
	const whereClause = {};
	if (sections.length > 0) {
		whereClause.id = { [Op.in]: sections };
	}
	try {
		const sections = await SectionModel.findAll({
			where: whereClause,
			order: [["createdAt", "DESC"]],
			limit: +req.query.limit || null,
			offset: +req.query.limit * +req.query.page || null,
		});
		const total = await SectionModel.count({ where: whereClause });
		res.status(200).json({
			state: "success",
			sections,
			total,
		});
	} catch (error) {
		return next(new AppError(error, 500));
	}
});
exports.getSection = catchAsync(async (req, res, next) => {
	const SectionModel = getModel(req.headers["x-year"], "SectionModel");
	try {
		const section = await SectionModel.findByPk(req.params.id);
		res.status(200).json({
			state: "success",
			section,
		});
	} catch (error) {
		return next(new AppError(error, 500));
	}
});

exports.addSection = catchAsync(async (req, res, next) => {
	const SectionModel = getModel(req.headers["x-year"], "SectionModel");
	try {
		await req.db.transaction(async (t) => {
			await SectionModel.create(
				{
					name: req.body.name,
					description: req.body.description,
				},
				{ transaction: t }
			);
		});
		res.status(200).json({
			state: "success",
		});
	} catch (error) {
		return next(new AppError(error, 500));
	}
});
exports.deleteSection = catchAsync(async (req, res, next) => {
	const SectionModel = getModel(req.headers["x-year"], "SectionModel");
	try {
		await req.db.transaction(async (t) => {
			await SectionModel.destroy(
				{
					where: { id: req.params.id },
				},
				{ transaction: t }
			);
		});
		res.status(200).json({
			state: "success",
		});
	} catch (error) {
		return next(new AppError(error, 500));
	}
});
exports.updateSection = catchAsync(async (req, res, next) => {
	const SectionModel = getModel(req.headers["x-year"], "SectionModel");
	try {
		await req.db.transaction(async (t) => {
			await SectionModel.update(
				{ name: req.body.name, description: req.body.description },
				{
					where: { id: req.params.id },
					transaction: t,
				}
			);
		});
		res.status(200).json({
			state: "success",
		});
	} catch (error) {
		return next(new AppError(error, 500));
	}
});
