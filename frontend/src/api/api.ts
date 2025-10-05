import axios from 'axios';

const instance = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`, // Node Express backend URL
      headers: {
    "Content-Type": "application/json"
  },
    // withCredentials: true, // Important for session cookies
});

export default instance;