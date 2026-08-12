import bcrypt from 'bcrypt';
import { db } from '../../config/db';
import { AppError } from '../../utils/AppError';
import { signToken } from '../../utils/jwt.util';
import { LoginDto, Staff } from '../../types/models';

export class AuthService {
  async login(dto: LoginDto): Promise<{ token: string; staff: Omit<Staff, 'password_hash'> }> {
    const staff = await db<Staff>('staff').where({ email: dto.email }).first();

    if (!staff) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(dto.password, staff.password_hash);
    if (!isMatch) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const token = signToken({ id: staff.id, email: staff.email });

    const { password_hash: _password_hash, ...staffWithoutPassword } = staff;
    return { token, staff: staffWithoutPassword };
  }
}
