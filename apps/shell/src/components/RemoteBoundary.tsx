import { Button, EmptyState } from "@contamais/ui";
import { Component, Suspense, type ReactNode } from "react";

/** Fallback de carregamento de um microfrontend remoto. */
function RemoteLoading({ name }: { name: string }) {
  return (
    <div className="center-pad">
      <div className="muted">Carregando módulo {name}…</div>
    </div>
  );
}

interface ErrState {
  hasError: boolean;
}

/** Error boundary: se um remote falhar (ex.: offline), não derruba o host. */
class RemoteErrorBoundary extends Component<
  { name: string; children: ReactNode },
  ErrState
> {
  state: ErrState = { hasError: false };

  static getDerivedStateFromError(): ErrState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <EmptyState
          icon="🔌"
          title={`Módulo "${this.props.name}" indisponível`}
          description="Verifique se o microfrontend está rodando e tente novamente."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => this.setState({ hasError: false })}
            >
              Tentar de novo
            </Button>
          }
        />
      );
    }
    return this.props.children;
  }
}

export function RemoteBoundary({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <RemoteErrorBoundary name={name}>
      <Suspense fallback={<RemoteLoading name={name} />}>{children}</Suspense>
    </RemoteErrorBoundary>
  );
}
