import { Request, Response } from 'express';
import { RentalService } from './rental.service';
import { sendSuccess } from '../../utils/response.util';
import { CreateRentalDto, UpdateRentalDto, RentalQueryDto } from '../../types/models';
import { getIdParam } from '../../utils/request.util';

const rentalService = new RentalService();

export class RentalController {
  async findAll(req: Request, res: Response): Promise<void> {
    const query = req.validatedQuery as unknown as RentalQueryDto;
    const result = await rentalService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      vehicle_id: query.vehicle_id,
      status: query.status,
      start_date: query.start_date,
      end_date: query.end_date,
    });
    sendSuccess(res, result.data, 200, result.meta);
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = getIdParam(req);
    const rental = await rentalService.findById(id);
    sendSuccess(res, rental);
  }

  async create(req: Request, res: Response): Promise<void> {
    const dto = req.body as CreateRentalDto;
    const rental = await rentalService.create(dto);
    sendSuccess(res, rental, 201);
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = getIdParam(req);
    const dto = (req.body ?? {}) as UpdateRentalDto;
    const rental = await rentalService.update(id, dto);
    sendSuccess(res, rental);
  }

  async remove(req: Request, res: Response): Promise<void> {
    const id = getIdParam(req);
    await rentalService.delete(id);
    sendSuccess(res, { message: 'Rental deleted successfully' });
  }
}
