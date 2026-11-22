import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

const SESSION_KEY = "madu-petani-admin-auth";

const AdminLoginScreen = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Masuk Pengelola | MADU PETANI";

    if (window.sessionStorage.getItem(SESSION_KEY) === "true") {
      navigate("/admin", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!username.trim() || !password) {
      setMessage("Nama pengguna dan kata sandi perlu diisi.");
      return;
    }

    if (username.trim() !== "admin" || password !== "madupetani123") {
      setMessage("Nama pengguna atau kata sandi belum cocok.");
      return;
    }

    window.sessionStorage.setItem(SESSION_KEY, "true");
    navigate("/admin", { replace: true });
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

        <div className="mt-6 rounded-2xl border border-brand-gold/40 bg-brand-cream p-4 text-sm text-brand-ink">
          <p className="mb-2 font-bold">Akun contoh untuk mencoba</p>
          <p className="m-0">Nama pengguna: admin</p>
          <p className="mb-0 mt-1">Kata sandi: madupetani123</p>
        </div>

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
            className="inline-flex w-full items-center justify-center rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
            type="submit"
          >
            Masuk
          </button>
        </form>
      </section>
    </main>
  );
};

export default AdminLoginScreen;
