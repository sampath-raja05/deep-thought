import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Breadcrumb, ButtonOne } from "../../../../components";
import { getDataPegawai, getMe } from "../../../../config/redux/action";
import Layout from "../../../../layout";
import { formatDisplayDate } from "../../../../shared/utils/date";

const getTodayDate = () => new Date().toISOString().split("T")[0];

const OvertimeEntry = () => {
  const [formData, setFormData] = useState({
    worker_id: "",
    overtime_date: getTodayDate(),
    hours: "",
    reason: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [entries, setEntries] = useState([]);
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isError, user } = useSelector((state) => state.auth);
  const { dataPegawai } = useSelector((state) => state.dataPegawai);

  const validateForm = () => {
    const errors = {};
    const selectedDate = new Date(`${formData.overtime_date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!formData.worker_id) {
      errors.worker_id = "Pilih pekerja terlebih dahulu";
    }

    if (!formData.overtime_date) {
      errors.overtime_date = "Tanggal lembur wajib diisi";
    } else if (Number.isNaN(selectedDate.getTime())) {
      errors.overtime_date = "Tanggal lembur tidak valid";
    } else {
      const diffDays = Math.floor((today - selectedDate) / (1000 * 60 * 60 * 24));

      if (selectedDate > today) {
        errors.overtime_date = "Tanggal lembur tidak boleh di masa depan";
      } else if (diffDays > 7) {
        errors.overtime_date = "Tanggal lembur tidak boleh lebih dari 7 hari yang lalu";
      }
    }

    const hours = Number(formData.hours);
    if (!formData.hours) {
      errors.hours = "Jam lembur wajib diisi";
    } else if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
      errors.hours = "Jam lembur harus berupa angka bulat antara 1 sampai 6";
    }

    if (!formData.reason.trim()) {
      errors.reason = "Alasan lembur wajib diisi";
    } else if (formData.reason.trim().length < 10) {
      errors.reason = "Alasan lembur minimal 10 karakter";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const fetchEntries = async () => {
    try {
      const response = await axios.get("http://localhost:5000/overtime_entries");
      setEntries(response.data);
    } catch (error) {
      setApiError(error.response?.data?.msg || "Gagal memuat data lembur");
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setFormErrors((current) => ({
      ...current,
      [name]: "",
    }));
    setApiError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setApiError("");

    try {
      await axios.post("http://localhost:5000/overtime_entries", {
        ...formData,
        worker_id: Number(formData.worker_id),
        hours: Number(formData.hours),
        reason: formData.reason.trim(),
      });

      await fetchEntries();
      setFormData({
        worker_id: "",
        overtime_date: getTodayDate(),
        hours: "",
        reason: "",
      });
      setFormErrors({});

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Data lembur berhasil dikirim ke payroll",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      setApiError(error.response?.data?.msg || "Gagal menyimpan data lembur");
    } finally {
      setIsSubmitting(false);
    }
  };

  const workerOptions = useMemo(
    () =>
      dataPegawai.map((pegawai) => (
        <option key={pegawai.id} value={pegawai.id}>
          {pegawai.nama_pegawai} - {pegawai.jabatan}
        </option>
      )),
    [dataPegawai]
  );

  useEffect(() => {
    dispatch(getMe());
    dispatch(getDataPegawai());
    fetchEntries();
  }, [dispatch]);

  useEffect(() => {
    if (isError) {
      navigate("/login");
    }

    if (user && user.hak_akses !== "admin") {
      navigate("/dashboard");
    }
  }, [isError, navigate, user]);

  return (
    <Layout>
      <Breadcrumb pageName="Overtime Entry" />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
            <h3 className="font-medium text-black dark:text-white">Log Lembur Pekerja</h3>
          </div>

          <form onSubmit={handleSubmit} className="p-6.5">
            {apiError && <p className="mb-4 text-sm text-meta-1">{apiError}</p>}

            <div className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                Pekerja <span className="text-meta-1">*</span>
              </label>
              <select
                name="worker_id"
                value={formData.worker_id}
                onChange={handleChange}
                className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              >
                <option value="">Pilih pekerja</option>
                {workerOptions}
              </select>
              {formErrors.worker_id && <p className="mt-2 text-sm text-meta-1">{formErrors.worker_id}</p>}
            </div>

            <div className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                Tanggal <span className="text-meta-1">*</span>
              </label>
              <input
                type="date"
                name="overtime_date"
                value={formData.overtime_date}
                onChange={handleChange}
                className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              />
              {formErrors.overtime_date && <p className="mt-2 text-sm text-meta-1">{formErrors.overtime_date}</p>}
            </div>

            <div className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                Jam Lembur <span className="text-meta-1">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="6"
                step="1"
                name="hours"
                value={formData.hours}
                onChange={handleChange}
                placeholder="Masukkan jam lembur"
                className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              />
              {formErrors.hours && <p className="mt-2 text-sm text-meta-1">{formErrors.hours}</p>}
            </div>

            <div className="mb-6">
              <label className="mb-2.5 block text-black dark:text-white">
                Alasan <span className="text-meta-1">*</span>
              </label>
              <textarea
                rows="4"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                placeholder="Contoh: Pengecoran lantai proyek harus selesai malam ini"
                className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              />
              {formErrors.reason && <p className="mt-2 text-sm text-meta-1">{formErrors.reason}</p>}
            </div>

            <ButtonOne type="submit" disabled={isSubmitting}>
              <span>{isSubmitting ? "Menyimpan..." : "Submit Payroll"}</span>
            </ButtonOne>
          </form>
        </div>

        <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-medium text-black dark:text-white">Riwayat Lembur</h3>
              <p className="mt-1 text-sm text-bodydark2">
                Semua entri di sini sudah berstatus submitted untuk payroll.
              </p>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="max-w-full overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-2 text-left dark:bg-meta-4">
                    <th className="py-4 px-4 font-medium text-black dark:text-white">Tanggal</th>
                    <th className="py-4 px-4 font-medium text-black dark:text-white">Pekerja</th>
                    <th className="py-4 px-4 font-medium text-black dark:text-white">Designation</th>
                    <th className="py-4 px-4 font-medium text-black dark:text-white">Jam</th>
                    <th className="py-4 px-4 font-medium text-black dark:text-white">Alasan</th>
                    <th className="py-4 px-4 font-medium text-black dark:text-white">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <p className="text-black dark:text-white">{formatDisplayDate(entry.overtime_date)}</p>
                      </td>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <p className="text-black dark:text-white">{entry.data_pegawai?.nama_pegawai}</p>
                      </td>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <p className="text-black dark:text-white">{entry.data_pegawai?.jabatan}</p>
                      </td>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <p className="text-black dark:text-white">{entry.hours} jam</p>
                      </td>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <p className="text-black dark:text-white">{entry.reason}</p>
                      </td>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <span className="inline-flex rounded bg-success bg-opacity-10 py-1 px-3 text-sm font-medium text-success">
                          {entry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {entries.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="border-b border-[#eee] py-8 px-4 text-center text-bodydark2 dark:border-strokedark"
                      >
                        Belum ada data lembur.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 md:hidden">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded border border-stroke p-4 dark:border-strokedark"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-black dark:text-white">
                      {entry.data_pegawai?.nama_pegawai}
                    </p>
                    <p className="text-sm text-bodydark2">{entry.data_pegawai?.jabatan}</p>
                  </div>
                  <span className="inline-flex rounded bg-success bg-opacity-10 py-1 px-2 text-xs font-medium text-success">
                    {entry.status}
                  </span>
                </div>
                <p className="text-sm text-bodydark2">Tanggal: {formatDisplayDate(entry.overtime_date)}</p>
                <p className="text-sm text-bodydark2">Jam: {entry.hours} jam</p>
                <p className="mt-2 text-sm text-black dark:text-white">{entry.reason}</p>
              </div>
            ))}
            {entries.length === 0 && (
              <div className="rounded border border-dashed border-stroke p-4 text-sm text-bodydark2 dark:border-strokedark">
                Belum ada data lembur.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OvertimeEntry;
