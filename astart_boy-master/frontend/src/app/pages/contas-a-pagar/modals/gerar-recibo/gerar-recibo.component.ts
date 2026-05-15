import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Servico } from '../../../../models/servico.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DadosBancarios } from '../../../../models/dados-bancarios.model';
import { DadosBancariosService } from '../../../../services/dados-bancarios.service';


@Component({
  selector: 'app-gerar-recibo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gerar-recibo.component.html',
  styleUrls: ['./gerar-recibo.component.scss']
})
export class GerarReciboComponent {

    constructor(
    private dadosBancariosService: DadosBancariosService
  ) {}

  
  @Input() servicos: Servico[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() reciboGerado = new EventEmitter<{
    servicos: Servico[];
    dados_bancarios_id: number;
    data_pagamento: string | null;
    descontos: number;
    outras_despesas: number;
  }>();

  contasBancarias: DadosBancarios[] = [];

  // 🔹 campos do formulário
  dados_bancarios_id!: number;
  data_pagamento: string | null = null;
  descontos: number = 0;
  outras_despesas: number = 0;

  ngOnInit(): void {
    this.carregarContasBancarias();
  }

  carregarContasBancarias() {
    this.dadosBancariosService.getDados().subscribe({
      next: (res) => {
        this.contasBancarias = res;
      },
      error: (err) => {
        console.error('Erro ao carregar contas bancárias', err);
      }
    });
  }


get totalServicos(): number {
  return this.servicos.reduce((total, servico) => {
    const valor = Number(servico.rota?.valor) || 0;
    return total + valor;
  }, 0);
}

get totalFinal(): number {
  return (
    this.totalServicos
    - Number(this.descontos || 0)
    + Number(this.outras_despesas || 0)
  );
}


confirmar() {
  if (!this.dados_bancarios_id) {
    alert('Selecione uma conta bancária');
    return;
  }

  this.reciboGerado.emit({
    servicos: this.servicos,
    dados_bancarios_id: this.dados_bancarios_id,
    data_pagamento: this.data_pagamento,
    descontos: this.descontos,
    outras_despesas: this.outras_despesas
  });
}


  cancelar() {
    this.close.emit();
  }
}
