import mongoose from 'mongoose';

const bookCopySchema = new mongoose.Schema(
  {
    copyId: {
      type: String,
      required: [true, 'Copy ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Parent bookId is required'],
      index: true,
    },
    qrCodeValue: {
      type: String,
      required: [true, 'QR code value is required'],
      unique: true,
      trim: true,
    },
    qrImageUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'ISSUED', 'LOST', 'DAMAGED'],
      default: 'AVAILABLE',
      index: true,
    },
    shelfLocation: {
      type: String,
      trim: true,
      default: 'Rack A-01',
    },
    currentTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bookCopySchema.index({ bookId: 1, status: 1 });

export const BookCopy = mongoose.model('BookCopy', bookCopySchema);
