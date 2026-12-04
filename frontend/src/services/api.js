import axios from 'axios';

// Local (npm start): http://localhost:8080/api
// Docker: o build usa REACT_APP_API_URL=/api e o Nginx repassa para o backend.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
});

export default api;
