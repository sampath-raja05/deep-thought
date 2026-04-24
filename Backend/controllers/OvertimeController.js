import { Op, fn, col } from "sequelize";
import DataPegawai from "../models/DataPegawaiModel.js";
import OvertimeEntry from "../models/OvertimeEntryModel.js";

const DAILY_OT_MIN = 1;
const DAILY_OT_MAX = 6;
const MONTHLY_OT_MAX = 60;
const ENTRY_WINDOW_DAYS = 7;

const msPerDay = 24 * 60 * 60 * 1000;

const normalizeDate = (dateValue) => {
  const date = new Date(`${dateValue}T00:00:00`);
  date.setHours(0, 0, 0, 0);
  return date;
};

const validateOvertimePayload = ({ workerId, overtimeDate, hours, reason }) => {
  if (!workerId || !overtimeDate || hours === undefined || hours === null || !reason) {
    return "Semua field lembur wajib diisi";
  }

  const parsedHours = Number(hours);
  if (!Number.isInteger(parsedHours) || parsedHours < DAILY_OT_MIN || parsedHours > DAILY_OT_MAX) {
    return "Jam lembur harus berupa angka bulat antara 1 sampai 6 jam";
  }

  const selectedDate = normalizeDate(overtimeDate);
  if (Number.isNaN(selectedDate.getTime())) {
    return "Tanggal lembur tidak valid";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (selectedDate > today) {
    return "Tanggal lembur tidak boleh di masa depan";
  }

  const daysDiff = Math.floor((today - selectedDate) / msPerDay);
  if (daysDiff > ENTRY_WINDOW_DAYS) {
    return "Tanggal lembur tidak boleh lebih dari 7 hari yang lalu";
  }

  if (reason.trim().length < 10) {
    return "Alasan lembur minimal 10 karakter";
  }

  return null;
};

export const getOvertimeEntries = async (req, res) => {
  try {
    const overtimeEntries = await OvertimeEntry.findAll({
      attributes: ["id", "worker_id", "overtime_date", "hours", "reason", "status", "createdAt"],
      include: [
        {
          model: DataPegawai,
          attributes: ["id", "nama_pegawai", "nik", "jabatan"],
        },
      ],
      order: [
        ["overtime_date", "DESC"],
        ["createdAt", "DESC"],
      ],
    });

    res.status(200).json(overtimeEntries);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

export const createOvertimeEntry = async (req, res) => {
  const workerId = Number(req.body.worker_id);
  const overtimeDate = req.body.overtime_date;
  const hours = Number(req.body.hours);
  const reason = req.body.reason?.trim() || "";

  const validationError = validateOvertimePayload({
    workerId,
    overtimeDate,
    hours,
    reason,
  });

  if (validationError) {
    return res.status(400).json({ msg: validationError });
  }

  try {
    const worker = await DataPegawai.findOne({
      where: {
        id: workerId,
      },
    });

    if (!worker) {
      return res.status(404).json({ msg: "Pekerja tidak ditemukan" });
    }

    const duplicateEntry = await OvertimeEntry.findOne({
      where: {
        worker_id: workerId,
        overtime_date: overtimeDate,
      },
    });

    if (duplicateEntry) {
      return res.status(400).json({ msg: "Lembur untuk pekerja dan tanggal tersebut sudah ada" });
    }

    const monthStart = `${overtimeDate.slice(0, 7)}-01`;
    const monthEndDate = new Date(`${monthStart}T00:00:00`);
    monthEndDate.setMonth(monthEndDate.getMonth() + 1);
    monthEndDate.setDate(0);
    const monthEnd = monthEndDate.toISOString().split("T")[0];

    const monthlyHours = await OvertimeEntry.findOne({
      attributes: [[fn("COALESCE", fn("SUM", col("hours")), 0), "totalHours"]],
      where: {
        worker_id: workerId,
        overtime_date: {
          [Op.between]: [monthStart, monthEnd],
        },
      },
      raw: true,
    });

    const currentMonthlyHours = Number(monthlyHours?.totalHours || 0);
    if (currentMonthlyHours + hours > MONTHLY_OT_MAX) {
      return res.status(400).json({
        msg: "Total lembur bulanan tidak boleh melebihi 60 jam",
      });
    }

    const overtimeEntry = await OvertimeEntry.create({
      worker_id: workerId,
      overtime_date: overtimeDate,
      hours,
      reason,
      status: "Submitted for Payroll",
      created_by: req.userId,
    });

    res.status(201).json({
      msg: "Data lembur berhasil dikirim ke payroll",
      data: overtimeEntry,
    });
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};
