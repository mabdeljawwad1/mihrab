import axios from "axios";

export const api = axios.create({
  baseURL: "https://api.aladhan.com/v1",
  timeout: 10000,
});
