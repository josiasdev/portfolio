import { useEffect, useRef, useState } from "react";

const NAMESPACE = "josias-batista-portfolio";
const KEY = "visits";
const STORAGE_KEY = "portfolio_visit_counted_v1";

type CounterResponse = {
  value?: number;
};

export const useVisitorCount = () => {
  const [count, setCount] = useState<number | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const hasCounted = sessionStorage.getItem(STORAGE_KEY) === "1";
    const action = hasCounted ? "get" : "hit";
    const url = `https://abacus.jasoncameron.dev/${action}/${NAMESPACE}/${KEY}`;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Counter request failed: ${res.status}`);
        return res.json() as Promise<CounterResponse>;
      })
      .then((data) => {
        if (typeof data.value === "number") {
          setCount(data.value);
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
