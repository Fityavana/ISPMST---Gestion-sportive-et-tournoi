export const environment = {
  production: true
};

export const environments = {
  production: false,
  apiUrl: 'http://localhost:3001/',
  apiKey: localStorage.getItem("token")?"":localStorage.getItem("token")
};