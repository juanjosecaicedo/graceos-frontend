import { ChurchRequired } from "@/modules/church-scope/components/church-required";

/** El tablero de tareas (etiquetas y orden) es propio de cada sede. */
export default function TasksLayout({ children }: { children: React.ReactNode }) {
  return <ChurchRequired>{children}</ChurchRequired>;
}
