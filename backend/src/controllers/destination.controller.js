'use strict';

const destModel = require('../models/destination.model');
const { cacheGet, cacheSet } = require('../config/redis');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const getCategories = asyncHandler(async (_req, res) => {
  const cacheKey = 'catalog:categories:v1';
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.json({ success: true, data: cached, cached: true });
  }
  const categories = destModel.listCategories();
  await cacheSet(cacheKey, categories, 600);
  res.json({ success: true, data: categories, cached: false });
});

const getDestinations = asyncHandler(async (req, res) => {
  const { page, limit } = parsePagination(req.query, { page: 1, limit: 12, maxLimit: 50 });
  const scope = req.query.scope || '';
  const category = req.query.category || '';
  const search = req.query.search || '';
  const featured = req.query.featured || '';

  const cacheKey = `catalog:dests:${scope}:${category}:${search}:${featured}:${page}:${limit}`;
  let payload = await cacheGet(cacheKey);
  let fromCache = true;

  if (!payload) {
    fromCache = false;
    const { items, total } = destModel.listDestinations({ scope, category, search, featured, page, limit });
    payload = {
      items,
      pagination: buildPaginationMeta({ total, page, limit }),
    };
    await cacheSet(cacheKey, payload, 300);
  }

  let savedSlugs = [];
  if (req.user) {
    savedSlugs = await destModel.getSavedDestinationSlugs(req.user.id);
  }

  res.json({
    success: true,
    data: {
      items: payload.items.map((d) => ({ ...d, isSaved: savedSlugs.includes(d.slug) })),
      pagination: payload.pagination,
    },
    cached: fromCache,
    dataNotice: 'Destination daily budget ranges are sample planning estimates.',
  });
});

const getDestinationDetail = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  const dest = destModel.getDestinationBySlug(slug);
  if (!dest) throw new AppError(404, 'Destination not found.', 'DESTINATION_NOT_FOUND');

  let isSaved = false;
  if (req.user) {
    const saved = await destModel.getSavedDestinationSlugs(req.user.id);
    isSaved = saved.includes(slug);
  }

  res.json({ success: true, data: { ...dest, isSaved } });
});

const getTestimonials = asyncHandler(async (_req, res) => {
  const items = await destModel.listTestimonials();
  res.json({ success: true, data: items });
});

const toggleSaveDestination = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  const result = await destModel.toggleSavedDestination(req.user.id, slug);
  if (!result) throw new AppError(404, 'Destination not found.', 'DESTINATION_NOT_FOUND');
  res.json({
    success: true,
    message: result.saved ? 'Destination saved to favourites.' : 'Destination removed from favourites.',
    data: result,
  });
});

const getMySavedDestinations = asyncHandler(async (req, res) => {
  const slugs = await destModel.getSavedDestinationSlugs(req.user.id);
  const items = slugs.map((s) => destModel.getDestinationBySlug(s)).filter(Boolean);
  res.json({ success: true, data: items });
});

module.exports = {
  getCategories,
  getDestinations,
  getDestinationDetail,
  getTestimonials,
  toggleSaveDestination,
  getMySavedDestinations,
};
