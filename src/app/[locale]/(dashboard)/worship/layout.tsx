import { ChurchRequired } from "@/modules/church-scope/components/church-required";

/** Worship trabaja siempre sobre una sede concreta. */
export default function WorshipLayout({ children }: { children: React.ReactNode }) {
  return <ChurchRequired>{children}</ChurchRequired>;
}
