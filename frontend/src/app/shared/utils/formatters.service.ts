import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FormattersService {

  constructor() { }

  formatarCNPJ(valor?: string | null): string {
    if (!valor) return '';
    let v = valor.replace(/\D/g, '').substring(0, 14);

    return v
      .replace(/^(\d{2})(\d)/, "$1.$2")
      .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1/$2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }

  formatarCPF(valor?: string | null): string {
    if (!valor) return '';

    const digits = valor.replace(/\D/g, '').slice(0, 11);

    if (!digits) return '';

    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  formatarTelefone(valor?: string | null): string {
    if (!valor) return '';
    let v = valor.replace(/\D/g, '').substring(0, 11);

    if (v.length >= 2)
      v = `(${v.substring(0, 2)}) ${v.substring(2)}`;

    if (v.length >= 9)
      v = `${v.substring(0, 9)}-${v.substring(9)}`;

    return v;
  }

  formatarStatusRecibo(status?: string | null): string {
    if (!status) return '';

    const mapa: Record<string, string> = {
      pendente: 'Pendente',
      recibo_gerado: 'Recibo gerado',
      pago: 'Pago'
    };

    return mapa[status] ?? status.replace('_', ' ');
  }

formatarCEP(valor?: string | null): string {
  if (!valor) return '';
  
  // Remove tudo que não é número e limita a 8 dígitos
  let v = valor.replace(/\D/g, '').substring(0, 8);

  // Aplica a máscara 00000-000
  if (v.length > 5) {
    v = `${v.substring(0, 5)}-${v.substring(5)}`;
  }

  return v;
}

  formatarRG(valor?: string | null): string {
    if (!valor) return '';

    let v = valor.replace(/\D/g, '').substring(0, 9);

    return v
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1})$/, '$1-$2');
  }

  converterValorParaNumero(valor?: string | null): number {
    if (!valor) return 0;
    return Number(valor.replace(/\./g, '').replace(',', '.'));
  }

  // Formata input em moeda brasileira (para usar no (input) do HTML)
  formatarValorInput(valor?: string | null): string {
    if (!valor) return '';

    // Remove tudo que não é número
    let numeros = valor.replace(/\D/g, '');
    if (!numeros) return '';

    const numero = Number(numeros) / 100;

    return numero.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

}
