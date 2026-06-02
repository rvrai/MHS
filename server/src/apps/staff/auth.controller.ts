import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest, generateToken } from '../../shared/middleware/auth';
import { User } from '../../shared/models/user.model';
import { config } from '../../config/env';
import { z } from 'zod';

const staffLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

class StaffAuthController {
  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password } = staffLoginSchema.parse(req.body);
      const user = await User.findOne({
        emailHash: email,
        userType: { $in: ['staff'] },
        isActive: true,
        isArchived: false,
      }).select('+passwordHash');

      if (!user || !(await bcrypt.compare(password, user.passwordHash || ''))) {
        res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } });
        return;
      }

      const token = generateToken({
        userId: user._id.toString(),
        organizationId: user.organizationId?.toString() || null,
        branchId: user.branchId?.toString() || null,
        userType: user.userType,
        roles: user.roles?.map(r => r.toString()) || [],
        panel: 'staff',
        expiresIn: config.jwt.accessExpiry,
      });

      res.json({ success: true, data: { token, user: { userId: user._id, firstName: user.firstName, userType: user.userType } } });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }
}

export const staffAuthController = new StaffAuthController();
