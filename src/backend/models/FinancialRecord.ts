import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db.ts";
import { User } from "./User.ts";

export enum RecordType {
  INCOME = "INCOME",
  EXPENSE = "EXPENSE",
}

export class FinancialRecord extends Model {
  declare id: number;
  declare amount: number;
  declare type: RecordType;
  declare category: string;
  declare date: Date;
  declare notes: string;
  declare userId: number;
}

FinancialRecord.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(RecordType)),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "FinancialRecord",
  }
);

User.hasMany(FinancialRecord, { foreignKey: "userId", as: "records" });
FinancialRecord.belongsTo(User, { foreignKey: "userId", as: "user" });
