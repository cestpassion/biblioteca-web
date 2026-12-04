import { mensagemErro } from './erros';

test('usa o campo "erro" enviado pelo backend', () => {
  const erro = { response: { status: 409, data: { erro: 'Remova primeiro os livros deste autor.' } } };
  expect(mensagemErro(erro)).toBe('Remova primeiro os livros deste autor.');
});

test('junta as mensagens de validação por campo', () => {
  const erro = {
    response: { status: 400, data: { titulo: 'O título é obrigatório', autor: 'O autor é obrigatório' } },
  };
  expect(mensagemErro(erro)).toBe('O título é obrigatório O autor é obrigatório');
});

test('avisa quando o servidor não responde', () => {
  expect(mensagemErro(new Error('Network Error'))).toMatch(/backend está rodando/);
});

test('trata 404 como registro não encontrado', () => {
  expect(mensagemErro({ response: { status: 404, data: '' } })).toBe('Registro não encontrado.');
});

test('usa a mensagem padrão para o corpo genérico do Spring', () => {
  const erro = {
    response: { status: 500, data: { timestamp: '2026-11-19T10:00:00', error: 'Internal Server Error' } },
  };
  expect(mensagemErro(erro, 'Falhou.')).toBe('Falhou.');
});
