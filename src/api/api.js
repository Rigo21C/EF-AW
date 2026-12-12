import axios from 'axios';
const http = axios.create({ baseURL: 'http://localhost:3001' });
const data = (r) => r.data;
export const api = {
  list: (res) => http.get(`/${res}`).then(data),
  create: (res, body) => http.post(`/${res}`, body).then(data),
  update: (res, id, body) => http.put(`/${res}/${id}`, body).then(data),
  remove: (res, id) => http.delete(`/${res}/${id}`).then(data),
};
