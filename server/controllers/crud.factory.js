import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import pick from '../utils/pick.js';

/**
 * Builds list/get/create/update/remove/reorder handlers for a model.
 * - publicFilter: what anonymous visitors may see (e.g. { published: true })
 * - fields: whitelist of writable fields (prevents mass assignment)
 */
export default function crudFactory(Model, { publicFilter = {}, fields, sort = { order: 1, createdAt: -1 }, label = 'Item' }) {
  const canSeeAll = (req) => Boolean(req.admin) && (req.query.all === 'true' || req.query.all === '1');

  const list = asyncHandler(async (req, res) => {
    const filter = canSeeAll(req) ? {} : publicFilter;
    const items = await Model.find(filter).sort(sort).lean();
    res.json({ success: true, count: items.length, data: items });
  });

  const getOne = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: String(id).toLowerCase() };
    const item = await Model.findOne(canSeeAll(req) || req.admin ? query : { ...query, ...publicFilter }).lean();
    if (!item) throw new AppError(`${label} not found`, 404);
    res.json({ success: true, data: item });
  });

  const create = asyncHandler(async (req, res) => {
    const data = pick(req.body, fields);
    if (data.order === undefined) {
      const last = await Model.findOne().sort({ order: -1 }).select('order').lean();
      data.order = (last?.order ?? 0) + 1;
    }
    const item = await Model.create(data);
    res.status(201).json({ success: true, data: item });
  });

  const update = asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) throw new AppError(`${label} not found`, 404);
    item.set(pick(req.body, fields));
    await item.save(); // runs validators + pre hooks
    res.json({ success: true, data: item });
  });

  const remove = asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) throw new AppError(`${label} not found`, 404);
    res.json({ success: true, message: `${label} deleted` });
  });

  const reorder = asyncHandler(async (req, res) => {
    const { ids } = req.body;
    await Model.bulkWrite(ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: index + 1 } } } })));
    const items = await Model.find().sort(sort).lean();
    res.json({ success: true, data: items });
  });

  return { list, getOne, create, update, remove, reorder };
}
