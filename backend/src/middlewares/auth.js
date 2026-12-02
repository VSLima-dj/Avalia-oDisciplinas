import jwt from "jsonwebtoken";
import { Usuario } from "../models/index.js";

export async function authMiddleware(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ sucesso: false, erro: { codigo: "NAO_AUTENTICADO", mensagem: "Autenticação necessária." } });
    const payload = jwt.verify(token, process.env.JWT_SECRET || "development-secret-change-me");
    const usuario = await Usuario.findByPk(payload.sub);
    if (!usuario) throw new Error("invalid");
    req.user = usuario;
    next();
  } catch {
    res.status(401).json({ sucesso: false, erro: { codigo: "TOKEN_INVALIDO", mensagem: "Sessão inválida ou expirada." } });
  }
}

export function roleMiddleware(...roles) {
  return (req, res, next) => roles.includes(req.user?.perfil)
    ? next()
    : res.status(403).json({ sucesso: false, erro: { codigo: "ACESSO_NEGADO", mensagem: "Perfil sem permissão para esta operação." } });
}
