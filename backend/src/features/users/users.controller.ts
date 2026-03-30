import { Request, Response } from 'express';
import { UsersService } from './users.service';
import { createUserSchema, updateUserSchema, assignOutletSchema } from './users.schema';
import { success, error } from '@/shared/utils/response';

export class UsersController {
  static async createUser(req: any, res: Response) {
    try {
      const result = createUserSchema.safeParse(req.body);
      if (!result.success) {
          return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const user = await UsersService.createUser(result.data, req.user.id);
      return success(res, user, 201);
    } catch (err: any) {
        if (err.code === 'P2002') return error(res, 'Email already exists', 'CONFLICT', 409);
        return error(res, 'Could not create user', 'SERVER_ERROR', 500);
    }
  }

  static async getUsers(req: any, res: Response) {
    try {
      // Supervisor can only see users in their own outlet(s)
      let outletId = req.query.outletId ? parseInt(req.query.outletId as string) : undefined;
      
      if (req.user.role === 'supervisor') {
         // If a supervisor tries to fetch users from another outlet, block it.
         // If no outlet is provided, we default to the first one in their assigned list.
         const userOutlets = req.user.outletIds || [];
         if (outletId && !userOutlets.includes(outletId)) {
             return error(res, 'Access denied to this outlet staff', 'FORBIDDEN', 403);
         }
         outletId = outletId || userOutlets[0];
      }

      const filters = {
        roleId: req.query.roleId ? parseInt(req.query.roleId as string) : undefined,
        outletId,
        status: req.query.status as string,
      };

      const users = await UsersService.getUsers(filters);
      return success(res, users);
    } catch (err) {
      return error(res, 'Could not fetch users', 'SERVER_ERROR', 500);
    }
  }

  static async getUser(req: any, res: Response) {
      try {
          const id = parseInt(req.params.id);
          const user = await UsersService.getUser(id);
          if (!user) return error(res, 'User not found', 'NOT_FOUND', 404);

          // RBAC check: Supervisor can only view users in their own outlet
          if (req.user.role === 'supervisor') {
             const userOutlets = user.outlets.map(o => o.outletId);
             const supervisorOutlets = req.user.outletIds || [];
             const hasCommonOutlet = userOutlets.some(id => supervisorOutlets.includes(id));
             if (!hasCommonOutlet) {
                 return error(res, 'Access denied to this user profile', 'FORBIDDEN', 403);
             }
          }

          return success(res, user);
      } catch (err) {
          return error(res, 'Could not fetch user', 'SERVER_ERROR', 500);
      }
  }

  static async updateUser(req: any, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      // RBAC check: Only Super Admin can change email or role
      if (req.user.role !== 'super_admin') {
          return error(res, 'Only Super Admins can update core user details', 'FORBIDDEN', 403);
      }

      const result = updateUserSchema.safeParse(req.body);
      if (!result.success) {
          return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const user = await UsersService.updateUser(id, result.data);
      return success(res, user);
    } catch (err: any) {
      if (err.message === 'USER_HAS_OPEN_SESSION') {
        return error(res, 'User has an open till session. Close the session before deactivating.', 'BUSINESS_RULE_VIOLATION', 400);
      }
      return error(res, 'Could not update user', 'SERVER_ERROR', 500);
    }
  }

  static async deactivateUser(req: any, res: Response) {
      try {
          const id = parseInt(req.params.id);
          if (req.user.role !== 'super_admin') return error(res, 'Forbidden', 'FORBIDDEN', 403);
          
          await UsersService.updateUser(id, { status: 'inactive' });
          return success(res, { message: 'User deactivated' });
      } catch (err: any) {
          if (err.message === 'USER_HAS_OPEN_SESSION') {
              return error(res, 'User has an open till session. Close it first.', 'BUSINESS_RULE_VIOLATION', 400);
          }
          return error(res, 'Deactivation failed', 'SERVER_ERROR', 500);
      }
  }

  static async activateUser(req: any, res: Response) {
      try {
          const id = parseInt(req.params.id);
          if (req.user.role !== 'super_admin') return error(res, 'Forbidden', 'FORBIDDEN', 403);
          
          await UsersService.updateUser(id, { status: 'active' });
          return success(res, { message: 'User activated' });
      } catch (err) {
          return error(res, 'Activation failed', 'SERVER_ERROR', 500);
      }
  }


  static async assignOutlet(req: any, res: Response) {
      try {
          const result = assignOutletSchema.safeParse(req.body);
          if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);

          const assignment = await UsersService.assignOutlet(result.data, req.user.userId);
          return success(res, assignment);
      } catch (err) {
          return error(res, 'Could not assign outlet', 'SERVER_ERROR', 500);
      }
  }

  static async removeOutlet(req: Request, res: Response) {
      try {
          const userId = parseInt(req.params.userId);
          const outletId = parseInt(req.params.outletId);
          await UsersService.removeOutlet(userId, outletId);
          return success(res, { message: 'Outlet removed' });
      } catch (err) {
          return error(res, 'Could not remove outlet', 'SERVER_ERROR', 500);
      }
  }

  static async deleteUser(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await UsersService.deleteUser(id);
      return success(res, { message: 'User deleted successfully' });
    } catch (err: any) {
      if (err.message === 'USER_HAS_HISTORICAL_DATA') {
        return error(res, 'User cannot be deleted because they have historical transaction data. Please deactivate the user instead.', 'BUSINESS_RULE_VIOLATION', 400);
      }
      return error(res, 'Could not delete user', 'SERVER_ERROR', 500);
    }
  }

  static async getRoles(req: Request, res: Response) {
    try {
      const roles = await UsersService.getRoles();
      return success(res, roles);
    } catch (err) {
      return error(res, 'Could not fetch roles', 'SERVER_ERROR', 500);
    }
  }
}
