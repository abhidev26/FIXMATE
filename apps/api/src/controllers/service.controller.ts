
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { Service } from "../models/service.model.js";
import type {
  CreateServiceInput,
  UpdateServiceInput,
} from "../schemas/service.schema.js";

import { serviceQuerySchema } from "../schemas/service-query.schema.js";

import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../utils/api-error.js";

import { sendSuccess } from "../utils/api-response.js";

const createSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

// ADMIN: Create a service
export const createService: RequestHandler = async (req, res, next) => {
  try {
    const input = req.body as CreateServiceInput;
    const slug = createSlug(input.name);

    const existingService = await Service.findOne({ slug });

    if (existingService) {
      throw new ConflictError("A service with this name already exists");
    }

    const service = await Service.create({
      ...input,
      slug,
      isActive: true,
      status: "active",
    });

    return sendSuccess(res, {
      message: "Service created successfully",
      data: service,
      statusCode: 201,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      next(new ConflictError("A service with this name already exists"));
      return;
    }

    next(error);
  }
};

// PUBLIC: Get all active services with search and pagination
export const getServices: RequestHandler = async (req, res, next) => {
  try {
    const queryResult = serviceQuerySchema.safeParse(req.query);

    if (!queryResult.success) {
      next(
        new ValidationError(
          "Invalid service query parameters",
          queryResult.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          }))
        )
      );
      return;
    }

    const { page, limit, search, category } = queryResult.data;

    const filter: Record<string, unknown> = {
      isActive: true,
      status: "active",
    };

    if (category) {
      filter.category = category;
    }

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [services, total] = await Promise.all([
      Service.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Service.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return sendSuccess(res, {
      message: "Services retrieved successfully",
      data: {
        services,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUBLIC: Get one active service
export const getServiceById: RequestHandler = async (req, res, next) => {
  try {
    const serviceId = req.params.serviceId;

    if (!serviceId || !mongoose.isValidObjectId(serviceId)) {
      throw new BadRequestError("Invalid service ID");
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
      status: "active",
    }).lean();

    if (!service) {
      throw new NotFoundError("Service not found");
    }

    return sendSuccess(res, {
      message: "Service retrieved successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Update service details
export const updateService: RequestHandler = async (req, res, next) => {
  try {
    const serviceId = req.params.serviceId;

    if (!serviceId || !mongoose.isValidObjectId(serviceId)) {
      throw new BadRequestError("Invalid service ID");
    }

    const input = req.body as UpdateServiceInput;

    const service = await Service.findById(serviceId);

    if (!service) {
      throw new NotFoundError("Service not found");
    }

    if (input.name && input.name !== service.name) {
      const newSlug = createSlug(input.name);

      const existingService = await Service.findOne({
        slug: newSlug,
        _id: { $ne: service._id },
      });

      if (existingService) {
        throw new ConflictError("A service with this name already exists");
      }

      service.slug = newSlug;
    }

    Object.assign(service, input);

    await service.save();

    return sendSuccess(res, {
      message: "Service updated successfully",
      data: service,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      next(new ConflictError("A service with this name already exists"));
      return;
    }

    next(error);
  }
};

// ADMIN: Activate or deactivate a service
export const updateServiceStatus: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const serviceId = req.params.serviceId;

    if (!serviceId || !mongoose.isValidObjectId(serviceId)) {
      throw new BadRequestError("Invalid service ID");
    }

    const { status } = req.body as { status: "active" | "inactive" };

    const service = await Service.findByIdAndUpdate(
      serviceId,
      {
        status,
        isActive: status === "active",
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      throw new NotFoundError("Service not found");
    }

    return sendSuccess(res, {
      message: `Service ${status === "active" ? "activated" : "deactivated"} successfully`,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};
