import axios from "axios";

export const api = axios.create({
  baseURL: "https://api.aladhan.com/v1",

  timeout: 15000,

  headers: {
    Accept: "application/json",
  },
});

/* =========================================================
   Axios Error Logging
========================================================= */

api.interceptors.response.use(
  (response) => {
    console.log("MIHRAB API:", {
      url: response.config.url,
      status: response.status,
    });

    return response;
  },

  (error) => {
    console.error("MIHRAB API ERROR:", {
      message: error.message,

      code: error.code,

      url: error.config?.url,

      method: error.config?.method,

      status: error.response?.status,

      response: error.response?.data,
    });

    return Promise.reject(error);
  },
);
