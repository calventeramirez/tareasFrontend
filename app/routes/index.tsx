// app/routes/index.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router";

export default function Index() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    navigate(token ? "/dashboard" : "/login", { replace: true });
  }, [navigate]);

  return null;
}
