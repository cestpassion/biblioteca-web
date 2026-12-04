/**
 * Transforma o erro do Axios em uma mensagem legível.
 * O backend responde:
 *   400 -> {"campo": "mensagem", ...} ou {"erro": "..."}
 *   409 -> {"erro": "..."}
 */
export function mensagemErro(erro, padrao = 'Ocorreu um erro inesperado.') {
  const resposta = erro && erro.response;
  if (!resposta) {
    return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
  }
  if (resposta.status === 404) {
    return 'Registro não encontrado.';
  }
  const corpo = resposta.data;
  if (corpo && typeof corpo === 'object') {
    if (corpo.erro) return corpo.erro;
    // Corpo padrão do Spring ({timestamp, status, error, path}) não é útil para o usuário
    if (!corpo.timestamp) {
      const mensagens = Object.values(corpo).filter((v) => typeof v === 'string');
      if (mensagens.length) return mensagens.join(' ');
    }
  }
  return padrao;
}
