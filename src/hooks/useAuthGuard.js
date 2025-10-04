import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function useAuthGuard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const requireAuth = (action) => {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    action();
  };

  return { user, requireAuth };
}