import { useNavigate, useSearchParams } from "react-router-dom";

/** Setup steps opened from /plan/edit carry ?from=edit and return to /tonight after saving. */
export function useAfterStep(next: string) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const editing = params.get("from") === "edit";
  return { editing, go: () => navigate(editing ? "/tonight" : next) };
}
