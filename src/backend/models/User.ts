import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db.ts";

export enum UserRole {
  VIEWER = "VIEWER",
  ANALYST = "ANALYST",
  ADMIN = "ADMIN",
}

export class User extends Model {
  declare id: number;
  declare name: string;
  declare email: string;
  declare role: UserRole;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      defaultValue: UserRole.VIEWER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "User",
  }
);
