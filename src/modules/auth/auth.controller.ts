import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess } from '../../utils/response.util';
import { LoginDto } from '../../types/models';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    const dto = req.body as LoginDto;
    const result = await authService.login(dto);
    sendSuccess(res, result, 200);
  }
}
