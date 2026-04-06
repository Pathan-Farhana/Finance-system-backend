import { User, UserRole } from "../models/User.ts";
import { UserCreate } from "../schemas/userSchemas.ts";

export class UserService {
  static async getAllUsers() {
    return await User.findAll();
  }

  static async getUserById(id: number) {
    return await User.findByPk(id);
  }

  static async createUser(data: UserCreate) {
    return await User.create(data as any);
  }
}
