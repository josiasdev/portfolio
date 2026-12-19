import { useEffect, useRef, useState } from "react";

const NAMESPACE = "josiasbatistaportfolio";
const KEY = "visits";
const STORAGE_KEY = "portfolio_visit_counted_v1";

type CounterResponse = {
  count?: number;
  value?: number;
};

export const useVisitorCount = () => {
  const [count, setCount] = useState<number | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const hasCounted = sessionStorage.getItem(STORAGE_KEY) === "1";
    const action = hasCounted ? "" : "up";
    const base = `https://api.counterapi.dev/v1/${NAMESPACE}/${KEY}`;
    const url = action ? `${base}/${action}` : base;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Counter request failed: ${res.status}`);
        return res.json() as Promise<CounterResponse>;
      })
      .then((data) => {
        const next = typeof data.count === "number" ? data.count : data.value;
        if (typeof next === "number") {
          setCount(next);
          if (!hasCounted) sessionStorage.setItem(STORAGE_KEY, "1");
        }
      })
      .catch(() => {
        // Ignore counter errors (offline/adblock/rate limit) to avoid breaking the hero.
      })
      .finally(() => {
        window.clearTimeout(timeout);
      });

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, []);

  return count;
};
