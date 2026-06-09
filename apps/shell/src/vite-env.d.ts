/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_REMOTE_TRANSACTIONS?: string;
  readonly VITE_REMOTE_REPORTS?: string;
  readonly VITE_REMOTE_AUTH?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Microfrontends remotos expostos via Module Federation.
declare module "transactions/TransactionsApp" {
  import type { ComponentType } from "react";
  const Component: ComponentType<{
    month: string;
    onMutate?: () => void;
    /** muda de valor quando o host pede para abrir o formulário de adição */
    openAddSignal?: number;
  }>;
  export default Component;
}

declare module "reports/ReportsApp" {
  import type { ComponentType } from "react";
  const Component: ComponentType<{ month: string }>;
  export default Component;
}

declare module "auth/AuthApp" {
  import type { ComponentType } from "react";
  import type { RegisterInput } from "@contamais/shared";
  const Component: ComponentType<{
    onLogin: (email: string, password: string) => Promise<void>;
    onRegister: (input: RegisterInput) => Promise<void>;
    defaultMode?: "login" | "register";
  }>;
  export default Component;
}
