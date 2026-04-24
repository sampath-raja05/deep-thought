import { Sequelize } from "sequelize";
import db from "../config/Database.js";
import DataPegawai from "./DataPegawaiModel.js";

const { DataTypes } = Sequelize;

const OvertimeEntry = db.define(
  "overtime_entries",
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    worker_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    overtime_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    hours: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "Submitted for Payroll",
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    freezeTableName: true,
  }
);

DataPegawai.hasMany(OvertimeEntry, { foreignKey: "worker_id" });
OvertimeEntry.belongsTo(DataPegawai, { foreignKey: "worker_id" });

export default OvertimeEntry;
