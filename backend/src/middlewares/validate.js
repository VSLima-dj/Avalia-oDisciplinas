import Joi from "joi";

export function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      return res.status(422).json({
        sucesso: false,
        erro: {
          codigo: "DADOS_INVALIDOS",
          mensagem: error.details.map((detail) => detail.message).join(" ")
        }
      });
    }
    req.body = value;
    next();
  };
}
