import axios from 'axios';

// Local (npm start): http://localhost:8080/api
// Docker: o build usa REACT_APP_API_URL=/api e o Nginx repassa para o backend.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
});

const dados = (resposta) => resposta.data;

export const autorService = {
  listar: () => api.get('/autores').then(dados),
  buscar: (id) => api.get(`/autores/${id}`).then(dados),
  criar: (autor) => api.post('/autores', autor).then(dados),
  atualizar: (id, autor) => api.put(`/autores/${id}`, autor).then(dados),
  deletar: (id) => api.delete(`/autores/${id}`),
};

export const livroService = {
  listar: () => api.get('/livros').then(dados),
  listarPorAutor: (autorId) => api.get(`/livros/autor/${autorId}`).then(dados),
  buscar: (id) => api.get(`/livros/${id}`).then(dados),
  // Para vincular ao autor, o JSON leva só o id: "autor": {"id": 1}
  criar: (livro) => api.post('/livros', livro).then(dados),
  atualizar: (id, livro) => api.put(`/livros/${id}`, livro).then(dados),
  deletar: (id) => api.delete(`/livros/${id}`),
};

export default api;
