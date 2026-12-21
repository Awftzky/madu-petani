import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { isAdminAuthenticated, loginAdmin } from "../services/authApi";

const AdminLoginScreen = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Masuk Pengelola | MADU PETANI";

    if (isAdminAuthenticated()) {
      navigate("/admin", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!username.trim() || !password) {
      setMessage("Nama pengguna dan kata sandi perlu diisi.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    try {
      await loginAdmin(username.trim(), password);
      navigate("/admin", { replace: true });
    } catch (error: unknown) {
      setMessage(
        error instanceof TypeError
          ? "Layanan masuk belum dapat dihubungi. Silakan coba lagi nanti."
          : error instanceof Error
            ? error.message
            : "Permintaan belum berhasil. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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
          Masuk Pengelola
        </h1>
        <p className="mb-0 mt-3 leading-7 text-brand-muted">
          Masuk untuk mengatur produk dan informasi toko.
        </p>

        <form className="mt-7 flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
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
              autoComplete="current-password"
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
            <p className="m-0 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">
              {message}
            </p>
          )}

          <button
            className="inline-flex w-full items-center justify-center rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default AdminLoginScreen;
