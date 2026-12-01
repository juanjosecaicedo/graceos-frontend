import type { SetupFormValues } from "../../validations/setupFormValidation";

export const SETUP_STEPS = [
  { key: "church", title: "Sede" },
  { key: "churchDetails", title: "Configuración" },
  { key: "admin", title: "Administrador" },
  { key: "paymentMethods", title: "Pagos" },
] as const;

export const SETUP_DEFAULT_VALUES: Partial<SetupFormValues> = {
  church: {
    name: "",
    address: "",
    city: "",
    type: "central",
    state: "",
    email: "",
    phone: "",
    foundationDate: new Date().toISOString().split("T")[0],
  },
  admin: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  },
  churchDetails: {
    app_name: "",
    app_email: "",
    app_address: "",
    app_phone: "",
    app_website: "",
    system_timezone: "America/Bogota",
    system_language: "es",
  },
  paymentMethods: ["Efectivo", "Transferencia Bancaria"],
};
