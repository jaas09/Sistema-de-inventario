// components/scanner/BarcodeScanner.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Barcode, Scan, X } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (codigo: string) => void;
  onClose?: () => void;
  placeholder?: string;
}

export function BarcodeScanner({ onScan, onClose, placeholder = "Escanea o escribe código de barras" }: BarcodeScannerProps) {
  const [codigo, setCodigo] = useState('');
  const [modoScanner, setModoScanner] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Efecto para detectar scanner (entrada rápida)
  useEffect(() => {
    let buffer = '';
    let timeout: NodeJS.Timeout;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (!modoScanner) return;

      // Ignorar teclas de función
      if (e.key === 'Enter') {
        if (buffer.length > 5) {
          onScan(buffer);
          buffer = '';
        }
        return;
      }

      // Acumular caracteres (los scanners leen muy rápido)
      if (e.key.length === 1) {
        buffer += e.key;
        
        // Limpiar buffer después de 50ms sin tecla
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          buffer = '';
        }, 50);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [modoScanner, onScan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (codigo.trim()) {
      onScan(codigo.trim());
      setCodigo('');
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Barcode className="w-5 h-5 text-blue-600" />
          <span className="font-medium">Lector de Código de Barras</span>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            className="flex-1 font-mono"
            autoFocus
          />
          <Button type="submit" variant="default">
            <Scan className="w-4 h-4 mr-2" />
            Buscar
          </Button>
        </div>

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => setModoScanner(!modoScanner)}
            className={`px-3 py-1 rounded-md transition-colors ${
              modoScanner 
                ? 'bg-green-100 text-green-700 border border-green-300' 
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {modoScanner ? '🟢 Modo Scanner Activo' : '🔴 Activar Modo Scanner'}
          </button>
          {modoScanner && (
            <p className="text-xs text-muted-foreground">
              📷 Enfoca el código de barras y escanéalo
            </p>
          )}
        </div>
      </form>
    </Card>
  );
}