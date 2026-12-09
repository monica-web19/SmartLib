import { LibrarySettings } from '../models/LibrarySettings.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await LibrarySettings.getSettings();
  return sendSuccess(res, { data: { settings } });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await LibrarySettings.getSettings();
  Object.assign(settings, req.body);
  await settings.save();
  return sendSuccess(res, {
    message: 'Library settings updated.',
    data: { settings },
  });
});
