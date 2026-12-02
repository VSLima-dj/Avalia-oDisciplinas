export function errorMiddleware(error, req, res, next) {
  if (error.status) {
    return res.status(error.status).json({ sucesso: false, erro: { codigo: error.code || "REQUISICAO_INVALIDA", mensagem: error.message } });
  }
  console.error(error);
  res.status(500).json({ sucesso: false, erro: { codigo: "ERRO_INTERNO", mensagem: "Não foi possível concluir a operação." } });
}
