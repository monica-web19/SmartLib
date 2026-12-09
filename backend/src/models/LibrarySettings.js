import mongoose from 'mongoose';
import { env } from '../config/env.js';

const librarySettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    libraryName: {
      type: String,
      default: 'SmartLib Central University Library',
      trim: true,
    },
    borrowingPeriodDays: {
      type: Number,
      default: () => env.borrowingPeriodDays || 14,
      min: 1,
      max: 90,
    },
    dailyFine: {
      type: Number,
      default: () => env.dailyFine ?? 5,
      min: 0,
    },
    maximumBooksPerStudent: {
      type: Number,
      default: 5,
      min: 1,
      max: 20,
    },
    reservationEnabled: {
      type: Boolean,
      default: true,
    },
    gracePeriodDays: {
      type: Number,
      default: 0,
      min: 0,
      max: 14,
    },
  },
  {
    timestamps: true,
  }
);

librarySettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne({ key: 'default' });
  if (!settings) {
    settings = await this.create({
      key: 'default',
      borrowingPeriodDays: env.borrowingPeriodDays || 14,
      dailyFine: env.dailyFine ?? 5,
    });
  }
  return settings;
};

export const LibrarySettings = mongoose.model('LibrarySettings', librarySettingsSchema);
