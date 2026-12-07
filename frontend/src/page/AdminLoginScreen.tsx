import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import {
  getRegistrationStatus,
  isAdminAuthenticated,
  loginAdmin,
  registerAdmin,
} from "../services/authApi";

const AdminLoginScreen = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Masuk Pengelola | MADU PETANI";

    if (isAdminAuthenticated()) {
      navigate("/admin", { replace: true });
      return;
    }

    let active = true;
    void getRegistrationStatus()
      .then(({ registrationOpen: canRegister }) => {
        if (!active) return;
        setRegistrationOpen(canRegister);
        setMode(canRegister ? "register" : "login");
      })
      .catch(() => {
        if (active) {
          setMessage("Layanan masuk belum dapat dihubungi. Silakan coba lagi nanti.");
          setMessageType("error");
        }
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!username.trim() || !password) {
      setMessage("Nama pengguna dan kata sandi perlu diisi.");
      setMessageType("error");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    try {
      if (mode === "register") {
        if (!registrationOpen) {
          setMode("login");
          throw new Error("Akun pengelola sudah dibuat. Silakan masuk.");
        }
        await registerAdmin(username.trim(), password);
        setRegistrationOpen(false);
        setMode("login");
        setPassword("");
        setMessage("Akun pengelola berhasil dibuat. Silakan masuk.");
        setMessageType("success");
      } else {
        await loginAdmin(username.trim(), password);
        navigate("/admin", { replace: true });
      }
    } catch (error: unknown) {
      setMessage(
        error instanceof TypeError
          ? "Layanan masuk belum dapat dihubungi. Silakan coba lagi nanti."
          : error instanceof Error
            ? error.message
            : "Permintaan belum berhasil. Silakan coba lagi.",
      );
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRegistrationMode = mode === "register";

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-cream px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-9">
        <Link
          className="text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
          to="/"
        >
          Kembali ke toko
        </Link>
        <p className="mb-2 mt-8 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
          MADU PETANI
        </p>
        <h1 className="m-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
          {isRegistrationMode ? "Buat Akun Pengelola" : "Masuk Pengelola"}
        </h1>
        <p className="mb-0 mt-3 leading-7 text-brand-muted">
          {isRegistrationMode
            ? "Buat akun awal untuk mengatur produk dan informasi toko."
            : "Masuk untuk mengatur produk dan informasi toko."}
        </p>

        <form className="mt-7 space-y-5" noValidate onSubmit={handleSubmit}>
          <p className="m-0">
            <label className="block font-semibold text-brand-ink" htmlFor="admin-username">
              Nama Pengguna
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-3 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              minLength={3}
              maxLength={40}
              required
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setMessage("");
              }}
            />
          </p>
          <p className="m-0">
            <label className="block font-semibold text-brand-ink" htmlFor="admin-password">
              Kata Sandi
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-3 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
              id="admin-password"
              name="password"
              type="password"
              autoComplete={isRegistrationMode ? "new-password" : "current-password"}
              minLength={8}
              maxLength={72}
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setMessage("");
              }}
            />
          </p>

          {message && (
            <p
              className={`m-0 rounded-xl p-3 text-sm ${messageType === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"}`}
              role={messageType === "error" ? "alert" : "status"}
            >
              {message}
            </p>
          )}

          <button
            className="inline-flex w-full items-center justify-center rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Memproses..."
              : isRegistrationMode
                ? "Buat Akun"
                : "Masuk"}
          </button>
        </form>

        {registrationOpen && (
          <button
            className="mt-5 w-full text-center text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
            type="button"
            onClick={() => {
              setMode(isRegistrationMode ? "login" : "register");
              setMessage("");
            }}
          >
            {isRegistrationMode ? "Sudah punya akun? Masuk" : "Buat akun awal pengelola"}
          </button>
        )}
      </section>
    </main>
  );
};

export default AdminLoginScreen;
