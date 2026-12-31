
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { Address } from "../models/address.model.js";
import { User } from "../models/user.model.js";

import type {
  CreateAddressInput,
  UpdateAddressInput,
} from "../schemas/address.schema.js";

import {
  NotFoundError,
  UnauthorizedError,
} from "../utils/api-error.js";

import { sendSuccess } from "../utils/api-response.js";

// Return only public address fields.
const formatAddress = (address: InstanceType<typeof Address>) => ({
  id: address._id.toString(),
  addressType: address.addressType,
  fullName: address.fullName,
  phone: address.phone,
  houseNumber: address.houseNumber,
  street: address.street,
  area: address.area,
  city: address.city,
  state: address.state,
  pincode: address.pincode,
  landmark: address.landmark ?? null,
  isDefault: address.isDefault,
  createdAt: address.createdAt,
  updatedAt: address.updatedAt,
});

// Validate customer identity and account existence.
const getCustomerId = async (
  userId: string
): Promise<string> => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new UnauthorizedError("Invalid customer identity");
  }

  const user = await User.findOne({
    _id: userId,
    role: "customer",
    status: "active",
  }).select("_id");

  if (!user) {
    throw new UnauthorizedError("Customer account is unavailable");
  }

  return user._id.toString();
};

// CREATE CUSTOMER ADDRESS
export const createAddress: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      throw new UnauthorizedError("Authentication required");
    }

    const userId = await getCustomerId(req.user.userId);
    const input = req.body as CreateAddressInput;

    const addressCount = await Address.countDocuments({ userId });

    // First address is automatically the default.
    const shouldBeDefault =
      addressCount === 0 || input.isDefault === true;

    if (shouldBeDefault) {
      await Address.updateMany(
        { userId },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.create({
      ...input,
      userId,
      isDefault: shouldBeDefault,
    });

    sendSuccess(res, {
      statusCode: 201,
      message: "Address created successfully",
      data: {
        address: formatAddress(address),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL CUSTOMER ADDRESSES
export const getAddresses: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      throw new UnauthorizedError("Authentication required");
    }

    const userId = await getCustomerId(req.user.userId);

    const addresses = await Address.find({ userId }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    sendSuccess(res, {
      message: "Addresses retrieved successfully",
      data: {
        addresses: addresses.map(formatAddress),
        total: addresses.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE CUSTOMER ADDRESS
export const updateAddress: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      throw new UnauthorizedError("Authentication required");
    }

    const userId = await getCustomerId(req.user.userId);
    const addressId = String(req.params.addressId);

    if (!mongoose.isValidObjectId(addressId)) {
      throw new NotFoundError("Address not found");
    }

    const input = req.body as UpdateAddressInput;

    const address = await Address.findOne({
      _id: addressId,
      userId,
    });

    if (!address) {
      throw new NotFoundError("Address not found");
    }

    if (input.isDefault === true) {
      await Address.updateMany(
        { userId, _id: { $ne: addressId } },
        { $set: { isDefault: false } }
      );
    }

    Object.assign(address, input);

    await address.save();

    sendSuccess(res, {
      message: "Address updated successfully",
      data: {
        address: formatAddress(address),
      },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE CUSTOMER ADDRESS
export const deleteAddress: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      throw new UnauthorizedError("Authentication required");
    }

    const userId = await getCustomerId(req.user.userId);
    const addressId = String(req.params.addressId);

    if (!mongoose.isValidObjectId(addressId)) {
      throw new NotFoundError("Address not found");
    }

    const address = await Address.findOneAndDelete({
      _id: addressId,
      userId,
    });

    if (!address) {
      throw new NotFoundError("Address not found");
    }

    // Promote the most recently created address if the default was deleted.
    if (address.isDefault) {
      await Address.findOneAndUpdate(
        { userId },
        { $set: { isDefault: true } },
        {
          sort: { createdAt: -1 },
          new: true,
        }
      );
    }

    sendSuccess(res, {
      message: "Address deleted successfully",
      data: {
        deletedAddressId: address._id.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// SET DEFAULT CUSTOMER ADDRESS
export const setDefaultAddress: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      throw new UnauthorizedError("Authentication required");
    }

    const userId = await getCustomerId(req.user.userId);
    const addressId = String(req.params.addressId);

    if (!mongoose.isValidObjectId(addressId)) {
      throw new NotFoundError("Address not found");
    }

    const address = await Address.findOne({
      _id: addressId,
      userId,
    });

    if (!address) {
      throw new NotFoundError("Address not found");
    }

    await Address.updateMany(
      { userId },
      { $set: { isDefault: false } }
    );

    address.isDefault = true;
    await address.save();

    sendSuccess(res, {
      message: "Default address updated successfully",
      data: {
        address: formatAddress(address),
      },
    });
  } catch (error) {
    next(error);
  }
};
