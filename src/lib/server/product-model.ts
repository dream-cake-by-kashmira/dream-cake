import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type {
  CakeFlavorOption,
  CakeItemType,
  CakeToppingOption,
  CakeVariantOption,
} from '@/lib/types';

export interface IProductDocument extends Document {
  name: string;
  slug: string;
  previousSlugs: string[];
  shortDescription: string;
  description: string;
  price: number;
  imageUrl: string;
  cloudinaryPublicId: string;
  category: string;
  itemType: CakeItemType;
  isAvailable: boolean;
  isFeatured: boolean;
  allowsCustomName: boolean;
  variants: CakeVariantOption[];
  flavors: CakeFlavorOption[];
  toppings: CakeToppingOption[];
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema = new Schema<CakeVariantOption>(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const FlavorSchema = new Schema<CakeFlavorOption>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    priceDelta: { type: Number, default: 0 },
  },
  { _id: false }
);

const ToppingSchema = new Schema<CakeToppingOption>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: [true, 'Cake name is required'],
      trim: true,
      maxlength: [140, 'Cake name cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    previousSlugs: {
      type: [String],
      default: [],
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [260, 'Short description cannot exceed 260 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [4000, 'Full description cannot exceed 4000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be at least 0'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: [true, 'Image identifier is required'],
      trim: true,
    },
    category: {
      type: String,
      default: 'Signature Cakes',
      trim: true,
      maxlength: [80, 'Category cannot exceed 80 characters'],
      index: true,
    },
    itemType: {
      type: String,
      enum: ['cake', 'cupcake', 'pastry', 'bento', 'other'],
      default: 'cake',
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    allowsCustomName: {
      type: Boolean,
      default: true,
    },
    variants: {
      type: [VariantSchema],
      default: [],
    },
    flavors: {
      type: [FlavorSchema],
      default: [],
    },
    toppings: {
      type: [ToppingSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ isAvailable: 1, category: 1, createdAt: -1 });
ProductSchema.index({ isAvailable: 1, isFeatured: 1, createdAt: -1 });
ProductSchema.index({ name: 'text', shortDescription: 'text', category: 'text' });

export const ProductModel: Model<IProductDocument> =
  (mongoose.models.Product as Model<IProductDocument>) ||
  mongoose.model<IProductDocument>('Product', ProductSchema);
