import { useContext, useState, createContext, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

// Pick backend URL from env for easy local/production switching
const apiBaseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

// Create an axios instance so we can add interceptors and avoid global defaults
const api = axios.create({ baseURL: apiBaseURL });

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();

  const [token, setToken] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [input,setInput] = useState("");

  const fetchBlogs = async () => {
    try{
      const {data} = await api.get('/api/blog/all');
      data.success ? setBlogs(data.blogs) : toast.error(data.message);
    } catch(error){
       toast.error(error.message)
    }
  }

  useEffect(()=>{
     fetchBlogs();
     const token = localStorage.getItem("token");
     if (token){
      setToken(token);
      // set instance header just in case; interceptors will also attach token on each request
      api.defaults.headers.common["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
     }

    // Request interceptor: attach latest token from localStorage
    const reqInterceptor = api.interceptors.request.use((config) => {
      const t = localStorage.getItem('token');
      if (t) {
        config.headers = config.headers || {};
        config.headers['Authorization'] = t.startsWith('Bearer ') ? t : `Bearer ${t}`;
      }
      return config;
    });

    // Response interceptor: handle 401 centrally
    const resInterceptor = api.interceptors.response.use(
      (res) => res,
      (error) => {
        if (error?.response?.status === 401) {
          // Token invalid/expired: clear and redirect to admin login
          localStorage.removeItem('token');
          setToken(null);
          toast.error('Session expired. Please login again.');
          navigate('/admin');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(reqInterceptor);
      api.interceptors.response.eject(resInterceptor);
    };
  },[navigate])

  const value = {
   axios: api, navigate, token, setToken, blogs, setBlogs, input, setInput
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  return useContext(AppContext);
};
