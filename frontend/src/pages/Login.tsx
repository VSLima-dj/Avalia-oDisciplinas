import { useState, type FormEvent } from "react";
import { api } from "../api";
import type { Usuario } from "../types";

export default function Login({ onLogin }: { onLogin: (usuario: Usuario) => void }) {
  const [modo, setModo] = useState<"entrar" | "cadastro">("entrar");
  const [form, setForm] = useState({ nome: "", matricula: "", email: "", senha: "", identificador: "" });
  const [erro, setErro] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    setErro("");
    try {
      const identificador = form.identificador.trim();
      const usuario = modo === "entrar"
        ? await api<Usuario>("/auth/login", {
          method: "POST",
          body: JSON.stringify(identificador.includes("@")
            ? { email: identificador, senha: form.senha }
            : { matricula: identificador, senha: form.senha })
        })
        : await api<Usuario>("/auth/register", { method: "POST", body: JSON.stringify(form) });
      onLogin(usuario);
    } catch (error) { setErro(error instanceof Error ? error.message : "Não foi possível continuar."); }
  }
  return (
    <main className="login-page">
      <section className="login-slogan"><h1>Agora é sua<br />vez, aluno.</h1></section>
      <section className="login-form-area">
        <form className="login-card" onSubmit={submit}>
          <h2>{modo === "entrar" ? "Avaliação de disciplinas" : "Cadastro de aluno"}</h2>
          {modo === "cadastro" && <label>Nome<input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required /></label>}
          {modo === "cadastro" && <label>Matrícula<input value={form.matricula} onChange={(e) => setForm({ ...form, matricula: e.target.value })} required /></label>}
          {modo === "cadastro"
            ? <label>E-mail institucional<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
            : <label>Matrícula ou E-mail institucional<input type="text" value={form.identificador} onChange={(e) => setForm({ ...form, identificador: e.target.value })} required /></label>}
          <label>Senha<input type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} required /></label>
          {erro && <p className="form-error">{erro}</p>}
          {modo === "entrar" && <p className="forgot">Esqueceu sua senha? <button type="button" onClick={() => setModo("cadastro")}>Clique aqui.</button></p>}
          <button className="primary login-button" type="submit">{modo === "entrar" ? "ENTRAR" : "CADASTRAR"}</button>
          <button className="text-button" type="button" onClick={() => setModo(modo === "entrar" ? "cadastro" : "entrar")}>{modo === "entrar" ? "Criar conta de aluno" : "Já tenho conta"}</button>
        </form>
      </section>
    </main>
  );
}
