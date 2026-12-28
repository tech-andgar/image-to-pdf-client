import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/CopyButton';

interface ErrorFallbackProps {
  error?: Error;
  errorText: string;
  onReset: () => void;
}

export function ErrorFallback({
  error,
  errorText,
  onReset,
}: ErrorFallbackProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="rounded-full bg-destructive/10 p-4">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            Oops! Algo salió mal
          </h1>
          <p className="text-muted-foreground">
            Ocurrió un error inesperado en la aplicación. Puedes intentar
            recargar la página o contactar soporte si el problema persiste.
          </p>
        </div>

        {error && (
          <div className="bg-muted p-4 rounded-lg text-left">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-sm">Error Details:</h3>
              <CopyButton text={errorText} />
            </div>
            <pre className="text-xs text-muted-foreground overflow-auto max-h-40">
              {errorText}
            </pre>
          </div>
        )}

        <div className="flex gap-2 justify-center">
          <Button onClick={onReset} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Intentar de nuevo
          </Button>
          <Button onClick={() => window.location.reload()}>
            Recargar página
          </Button>
        </div>

        <div className="text-sm text-muted-foreground border-t pt-4">
          Si el problema continúa, por favor reporta este error con los detalles
          técnicos mostrados arriba.
        </div>
      </div>
    </div>
  );
}
