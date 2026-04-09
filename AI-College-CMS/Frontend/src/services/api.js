import axios from 'axios';

export const api_cms = axios.create({ // normal logic
  //baseURL: 'https://backend-campusflow.onrender.com'
  baseURL: 'http://localhost:3000'
});