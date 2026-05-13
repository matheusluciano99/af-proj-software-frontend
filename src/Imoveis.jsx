import { useAuth0 } from "@auth0/auth0-react";
import React, { useEffect, useState } from "react";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";

const BASE_URL = "/api";

export default function ImoveisApp() {
  const [imoveis, setImoveis] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [form, setForm] = useState({ codigo: "", preco: "", status: "DISPONIVEL" });

  const { user, isAuthenticated, getAccessTokenSilently } = useAuth0();

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const accessToken = await getAccessTokenSilently();
        setToken(accessToken);
        const payload = JSON.parse(atob(accessToken.split(".")[1]));
        const roles = payload["https://social-insper.com/roles"] || [];
        setIsAdmin(roles.includes("ADMIN"));
      } catch (e) {
        console.error("Erro ao buscar token:", e);
      }
    };
    if (isAuthenticated) fetchToken();
  }, [isAuthenticated, getAccessTokenSilently]);

  useEffect(() => {
    if (token) fetchImoveis();
  }, [token]);

  if (!isAuthenticated) return <LoginButton />;

  async function fetchImoveis() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/properties`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Erro ao listar: ${res.status}`);
      setImoveis(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createImovel(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${BASE_URL}/properties`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          codigo: form.codigo,
          preco: parseFloat(form.preco),
          status: form.status,
          data_cadastro: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error(`Erro ao criar: ${res.status}`);
      const novo = await res.json();
      setImoveis((prev) => [...prev, novo]);
      setForm({ codigo: "", preco: "", status: "DISPONIVEL" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteImovel(id) {
    try {
      const res = await fetch(`${BASE_URL}/properties/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Erro ao excluir: ${res.status}`);
      setImoveis((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <img src={user.picture} alt={user.name} style={{ width: 48, borderRadius: "50%" }} />
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0 }}>{user.name}</h2>
          <p style={{ margin: 0, color: "#666" }}>{user.email} {isAdmin && <strong>(ADMIN)</strong>}</p>
        </div>
        <LogoutButton />
      </div>

      <h1>Imóveis</h1>
      {error && <div style={{ color: "red" }}>{error}</div>}

      {isAdmin && (
        <form onSubmit={createImovel} style={{ marginBottom: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
          <h3>Cadastrar Imóvel</h3>
          <input
            placeholder="Código"
            value={form.codigo}
            onChange={(e) => setForm({ ...form, codigo: e.target.value })}
            required
            style={{ marginRight: 8 }}
          />
          <input
            type="number"
            step="0.01"
            placeholder="Preço"
            value={form.preco}
            onChange={(e) => setForm({ ...form, preco: e.target.value })}
            required
            style={{ marginRight: 8 }}
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            style={{ marginRight: 8 }}
          >
            <option value="DISPONIVEL">DISPONIVEL</option>
            <option value="VENDIDO">VENDIDO</option>
            <option value="CANCELADO">CANCELADO</option>
          </select>
          <button type="submit">Cadastrar</button>
        </form>
      )}

      <button onClick={fetchImoveis} style={{ marginBottom: 16 }}>Carregar Imóveis</button>

      {loading ? (
        <div>Carregando...</div>
      ) : imoveis.length === 0 ? (
        <div>Nenhum imóvel encontrado.</div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {imoveis.map((i) => (
            <li key={i.id} style={{ padding: 12, border: "1px solid #ddd", borderRadius: 8, marginBottom: 8 }}>
              <div><strong>Código:</strong> {i.codigo}</div>
              <div><strong>Preço:</strong> R$ {i.preco}</div>
              <div><strong>Status:</strong> {i.status}</div>
              <div><strong>Cadastrado por:</strong> {i.email_admin}</div>
              <div><strong>Data:</strong> {new Date(i.data_cadastro).toLocaleString("pt-BR")}</div>
              {isAdmin && (
                <button
                  onClick={() => deleteImovel(i.id)}
                  style={{ marginTop: 8, padding: "4px 12px", background: "#dc2626", color: "white", border: "none", borderRadius: 4 }}
                >
                  Excluir
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
