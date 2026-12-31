
import mongoose, { Schema, type Model } from "mongoose";

export type AddressType = "home" | "work" | "other";

export interface IAddress {
  userId: mongoose.Types.ObjectId;
  addressType: AddressType;
  fullName: string;
  phone: string;
  houseNumber: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    addressType: {
      type: String,
      enum: ["home", "work", "other"],
      default: "home",
      required: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    houseNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    street: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    area: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    pincode: {
      type: String,
      required: true,
      match: /^[1-9]\d{5}$/,
    },

    landmark: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

addressSchema.index({ userId: 1, createdAt: -1 });

export const Address =
  (mongoose.models.Address as Model<IAddress> | undefined) ||
  mongoose.model<IAddress>("Address", addressSchema);
