import { Request, Response } from 'express';
import { VehicleService } from './vehicle.service';
import { sendSuccess } from '../../utils/response.util';
import { CreateVehicleDto, UpdateVehicleDto, VehicleQueryDto } from '../../types/models';
import { getIdParam } from '../../utils/request.util';

const vehicleService = new VehicleService();

export class VehicleController {
  async findAll(req: Request, res: Response): Promise<void> {
    const query = req.validatedQuery as unknown as VehicleQueryDto;
    const result = await vehicleService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      category: query.category,
      search: query.search,
    });
    sendSuccess(res, result.data, 200, result.meta);
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = getIdParam(req);
    const vehicle = await vehicleService.findById(id);
    sendSuccess(res, vehicle);
  }

  async create(req: Request, res: Response): Promise<void> {
    const dto = req.body as CreateVehicleDto;
    const photoFilename = req.file ? req.file.filename : null;
    const vehicle = await vehicleService.create(dto, photoFilename);
    sendSuccess(res, vehicle, 201);
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = getIdParam(req);
    const dto = (req.body ?? {}) as UpdateVehicleDto;
    const photoFilename = req.file ? req.file.filename : null;
    const vehicle = await vehicleService.update(id, dto, photoFilename);
    sendSuccess(res, vehicle);
  }

  async remove(req: Request, res: Response): Promise<void> {
    const id = getIdParam(req);
    await vehicleService.softDelete(id);
    sendSuccess(res, { message: 'Vehicle deleted successfully' });
  }
}
