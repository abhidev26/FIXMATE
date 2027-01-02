
import mongoose, { Schema, type Model } from "mongoose";

export type ServiceCategory =
  | "plumbing"
  | "electrical"
  | "cleaning"
  | "carpentry"
  | "painting"
  | "appliance-repair"
  | "ac-repair"
  | "pest-control"
  | "other";

export type ServiceStatus = "active" | "inactive";

export interface IService {
  name: string;
  slug: string;
  description: string;
  category: ServiceCategory;
  basePrice: number;
  estimatedDuration: number;
  imageUrl?: string;
  features: string[];
  isActive: boolean;
  status: ServiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "plumbing",
        "electrical",
        "cleaning",
        "carpentry",
        "painting",
        "appliance-repair",
        "ac-repair",
        "pest-control",
        "other",
      ],
      index: true,
    },

    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedDuration: {
      type: Number,
      required: true,
      min: 15,
      max: 1440,
    },

    imageUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },

    features: {
      type: [String],
      default: [],
      validate: {
        validator: (items: string[]) => items.length <= 20,
        message: "A service cannot have more than 20 features",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

serviceSchema.index({
  category: 1,
  isActive: 1,
  createdAt: -1,
});

export const Service =
  (mongoose.models.Service as Model<IService> | undefined) ||
  mongoose.model<IService>("Service", serviceSchema);
