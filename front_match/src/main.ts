import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import axios from 'axios';
import { environment,environments } from './environments/environment';
 
axios.defaults.baseURL = environments.apiUrl
  
axios.interceptors.request.use(function (config) {
  const token = localStorage.getItem("token")
  config.headers['authorization'] = `Bearer ${JSON.parse(token || '{}')}`;
  return config;
});
// Response interceptor for API calls
axios.interceptors.response.use((response) => {
  return response
}, async function (error) {
  const originalRequest = error.config;
  if (error.response.status === 401 && !originalRequest._retry && localStorage.getItem('token')) {
    originalRequest._retry = true;
    var access_token = ""
    const refreshtoken = localStorage.getItem("refresh")
    axios.defaults.headers.common['authorization'] = `Bearer ${JSON.parse(refreshtoken || '{}')}`;
    await axios.get('/refreshToken')
    .then((res:any)=>{
      access_token = res.data.token
      localStorage.setItem("auth",JSON.stringify({id:res.data.id,username:res.data.username,email:res.data.email}));
      localStorage.setItem("token",JSON.stringify(res.data.token));
      localStorage.setItem("refresh",JSON.stringify(res.data.refresh));
    })
    .catch((err:any)=>{
      localStorage.clear()
      window.location.href='/identification'
    })
    axios.defaults.headers.common['authorization'] = 'Bearer ' + access_token;
    return axios(originalRequest);
  }
  return Promise.reject(error);
});


if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
