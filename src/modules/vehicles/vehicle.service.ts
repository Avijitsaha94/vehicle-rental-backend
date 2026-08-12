import fs from 'fs';
import path from 'path';
import { VehicleRepository } from './vehicle.repository';
import { AppError } from '../../utils/AppError';
import { env } from '../../config/env';
import { Vehicle, CreateVehicleDto, UpdateVehicleDto, PaginatedResponse } from '../../types/models';

interface FindAllParams {
  page: number;
  limit: number;
  category?: string;
  search?: string;
}

export class VehicleService {
  private repo = new VehicleRepository();

  async findAll(params: FindAllParams): Promise<PaginatedResponse<Vehicle>> {
    const { data, total } = await this.repo.findAll(params);
    return {
      data,
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit) || 1,
      },
    };
  }

  async findById(id: number): Promise<Vehicle> {
    const vehicle = await this.repo.findById(id);
    if (!vehicle) {
      throw AppError.notFound('Vehicle not found');
    }
    return vehicle;
  }

  async create(dto: CreateVehicleDto, photoFilename: string | null): Promise<Vehicle> {
    const existing = await this.repo.findByPlateNumber(dto.plate_number);
    if (existing) {
      throw AppError.conflict('A vehicle with this plate number already exists');
    }

    const photo_path = photoFilename ? photoFilename : null;
    return this.repo.create({ ...dto, photo_path });
  }

  async update(id: number, dto: UpdateVehicleDto, photoFilename: string | null): Promise<Vehicle> {
    if (Object.keys(dto).length === 0 && !photoFilename) {
      throw AppError.badRequest('Provide at least one field or a photo to update');
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw AppError.notFound('Vehicle not found');
    }

    if (dto.plate_number && dto.plate_number !== existing.plate_number) {
      const plateOwner = await this.repo.findByPlateNumber(dto.plate_number);
      if (plateOwner) {
        throw AppError.conflict('A vehicle with this plate number already exists');
      }
    }

    const updatePayload: UpdateVehicleDto & { photo_path?: string | null } = { ...dto };

    if (photoFilename) {
      updatePayload.photo_path = photoFilename;
      if (existing.photo_path) {
        this.deletePhotoFile(existing.photo_path);
      }
    }

    const updated = await this.repo.update(id, updatePayload);
    if (!updated) {
      throw AppError.notFound('Vehicle not found');
    }
    return updated;
  }

  async softDelete(id: number): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw AppError.notFound('Vehicle not found');
    }
    await this.repo.softDelete(id);
  }

  private deletePhotoFile(filename: string): void {
    const filePath = path.join(env.upload.dir, filename);
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('Failed to delete old photo file:', err);
      }
    });
  }
}
