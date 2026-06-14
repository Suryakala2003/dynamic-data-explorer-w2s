import { useEffect, useState } from "react";
import { fetchData } from "../services/apiService";

const cache = {};

export const useFetch = (url) => {
  const [data, setData] = useState(cache[url] || []);
  const [loading, setLoading] = useState(!cache[url] && !!url);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const retry = () => {
    delete cache[url]; 
    setRetryCount(c => c + 1);
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!url) {
        if (active) {
          setLoading(false);
          setData([]);
        }
        return;
      }

      if (cache[url]) {
        if (active) {
          setData(cache[url]);
          setLoading(false);
          setError("");
        }
        return;
      }

      if (active) {
        setLoading(true);
        setError("");
      }

      try {
        const res = await fetchData(url);
        const newData = res.users || res.products || [];
        cache[url] = newData; 

        if (active) {
          setData(newData);
        }
      } catch (e) {
        if (active) setError("Something went wrong", e);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [url, retryCount]);

  return {
    data,
    loading,
    error,
    retry,
  };
};
