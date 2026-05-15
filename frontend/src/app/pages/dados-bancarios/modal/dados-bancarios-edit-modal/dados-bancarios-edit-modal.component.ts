import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DadosBancarios } from '../../../../models/dados-bancarios.model';

@Component({
  selector: 'app-dados-bancarios-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dados-bancarios-edit-modal.component.html',
  styleUrl: './dados-bancarios-edit-modal.component.scss'
})
export class DadosBancariosEditModalComponent implements OnChanges {

  @Input() dados!: DadosBancarios;
  @Output() close = new EventEmitter<void>();
  @Output() update = new EventEmitter<DadosBancarios>();

  form: DadosBancarios = {
    id: 0,
    user_id: 0,
    nome_conta: '',
    pix: '',
    agencia: '',
    conta_corrente: '',
    correntista: ''
  };

  erros = {
    nome_conta: '',
    pix: '',
    agencia: '',
    conta_corrente: '',
    correntista: ''
  };

  ngOnChanges() {
    if (this.dados) {
      this.form = { ...this.dados };
    }
  }

  fechar() {
    this.close.emit();
  }

  salvar() {

    this.erros = {
      nome_conta: '',
      pix: '',
      agencia: '',
      conta_corrente: '',
      correntista: ''
    };

    let invalido = false;

    if (!this.form.nome_conta?.trim()) {
      this.erros.nome_conta = "Selecione um banco.";
      invalido = true;
    }

    if (this.form.pix && this.form.pix.length < 3) {
      this.erros.pix = "Chave Pix inválida.";
      invalido = true;
    }

    if (!this.form.agencia?.trim()) {
      this.erros.agencia = "A agência é obrigatória.";
      invalido = true;
    }

    if (!this.form.conta_corrente?.trim()) {
      this.erros.conta_corrente = "A conta corrente é obrigatória.";
      invalido = true;
    }

    if (!this.form.correntista?.trim()) {
      this.erros.correntista = "O nome do correntista é obrigatório.";
      invalido = true;
    }

    if (invalido) return;

    this.update.emit(this.form);

      this.fechar();
  }

  mascaraAgencia(event: any) {
    let v = event.target.value.replace(/\D/g, '');
    v = v.slice(0, 4);
    event.target.value = v;
    this.form.agencia = v;
  }

  mascaraContaCorrente(event: any) {
    let v = event.target.value.replace(/\D/g, '');

    if (v.length > 1) {
      v = v.slice(0, -1) + '-' + v.slice(-1);
    }

    event.target.value = v;
    this.form.conta_corrente = v;
  }

  mascaraPix(event: any) {
    let v = event.target.value;
    const num = v.replace(/\D/g, '');

    if (num.length === 11) {
      v = num.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    else if (num.length === 14) {
      v = num.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    else if (num.length >= 8 && num.length <= 11) {
      let t = num;
      if (t.length > 2) t = '(' + t.slice(0, 2) + ') ' + t.slice(2);
      if (t.length > 9) t = t.slice(0, 9) + '-' + t.slice(9);
      v = t;
    }

    event.target.value = v;
    this.form.pix = v;
  }

  validarPix() {
    const pix = this.form.pix?.trim() || "";

    const temLetras = /[A-Za-z]/.test(pix);
    const formatoEmailInvalido = temLetras && (!pix.includes("@") || !pix.includes("."));

    if (formatoEmailInvalido) {
      this.erros.pix = "Se a chave for um email, coloque um endereço válido (ex: nome@dominio.com).";
    } else {
      this.erros.pix = "";
    }
  }
}
