import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-cliente-detalhes-modal',
  templateUrl: './cliente-detalhes-modal.component.html',
})
export class ClienteDetalhesModalComponent {
  @Input() cliente: any;
  @Output() close = new EventEmitter<void>();

  fechar() {
    this.close.emit();
  }


  // =============================================
// FORMATAÇÃO DE CPF E CNPJ
// =============================================
formatarCpf(cpf?: string | null): string {
  if (!cpf) return '';
  const digits = cpf.replace(/\D/g, '');
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

formatarCnpj(cnpj?: string | null): string {
  if (!cnpj) return '';
  const digits = cnpj.replace(/\D/g, '');
  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

}
