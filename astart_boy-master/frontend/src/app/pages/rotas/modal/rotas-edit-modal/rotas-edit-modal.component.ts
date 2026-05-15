import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ClienteService } from '../../../../services/cliente.service';
import { FuncionarioService } from '../../../../services/funcionario.service';
import { RotaService } from '../../../../services/rota.service';
import { ServicoService } from '../../../../services/servico.service';

import { Cliente } from '../../../../models/cliente.model';
import { Funcionario } from '../../../../models/funcionario.model';
import { Rota } from '../../../../models/rota.model';
import { Servico } from '../../../../models/servico.model';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';
import { ErrorHandlerHelper } from '../../../../shared/helpers/error-handler.helper';
import { FormattersService } from '../../../../shared/utils/formatters.service';


@Component({
  selector: 'app-rotas-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rotas-edit-modal.component.html',
  styleUrls: ['./rotas-edit-modal.component.scss']
})
export class RotasEditModalComponent implements OnInit, OnChanges {

  @Input() rota!: Rota;
  @Input() servico?: Servico;

  @Output() close = new EventEmitter<void>();
  @Output() update = new EventEmitter<{ rota: Rota; servico?: Servico }>();

  step = 1;
  salvando = false;

  clientes: Cliente[] = [];
  funcionarios: Funcionario[] = [];

  erros: {
    cliente?: string;
    endereco_inicio?: string;
    endereco_fim?: string;
    tipo_entrega?: string;
    valor?: string;
    data_rota?: string; 
    funcionario?: string;
    solicitante?: string;
  } = {};

  formRota = {
    cliente_id: null as number | null,
    endereco_inicio: '',
    endereco_fim: '',
    tipo_entrega: '',
    valor: '',
      data_rota: ''
  };

  formServico = {
    funcionario_id: null as number | null,
    solicitante_nome: '',
    observacao: ''
  };

  constructor(
    private clienteService: ClienteService,
    private funcionarioService: FuncionarioService,
    private rotaService: RotaService,
    private servicoService: ServicoService,
    private snackbar: SnackbarService,
    public formatters: FormattersService
  ) {}

  // ========================
  // LIFECYCLE
  // ========================
  ngOnInit(): void {
    this.carregarSelects();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rota'] && this.rota) {
      this.preencherFormulario();
    }
  }

  // ========================
  // LOAD SELECTS (REGRA AQUI)
  // ========================
  carregarSelects(): void {
    this.clienteService.getClientes().subscribe({
      next: data => (this.clientes = data)
    });

 this.funcionarioService.getFuncionarios().subscribe({
  next: data => {
    const funcionarioAtualId = this.servico?.funcionario_id ?? null;

    this.funcionarios = data.filter(f => {
      // Funcionário ativo (sem desligamento)
      if (
        !f.data_desligamento ||
        f.data_desligamento === '' ||
        f.data_desligamento === '0000-00-00' ||
        f.data_desligamento === '0000-00-00 00:00:00'
      ) {
        return true;
      }

      // EXCEÇÃO: funcionário desligado mas já vinculado à rota
      return f.id === funcionarioAtualId;
    });
  }
});

  }

private formatarDataParaInput(data: string | null | undefined): string {
  if (!data) return '';

  if (data.includes(' ')) {
    return data.split(' ')[0];
  }

  if (data.includes('T')) {
    return data.split('T')[0];
  }

  return data;
}


  // ========================
  // PREENCHER FORM
  // ========================
  preencherFormulario(): void {
    if (!this.rota) return;
console.log(this.rota.data_rota);

    this.formRota = {
      cliente_id: this.rota.cliente_id,
      endereco_inicio: this.rota.endereco_inicio ?? '',
      endereco_fim: this.rota.endereco_fim ?? '',
      tipo_entrega: this.rota.tipo_entrega ?? '',
      valor: this.rota.valor != null ? String(this.rota.valor).replace('.', ','): '',
    data_rota: this.formatarDataParaInput(this.rota.data_rota)
    };

    this.formServico = {
      funcionario_id: this.servico?.funcionario_id ?? null,
      solicitante_nome: this.servico?.solicitante_nome ?? '',
      observacao: this.servico?.observacao ?? ''
    };
  }

  // ========================
  // NAVEGAÇÃO
  // ========================
  avancar(): void {
    this.limparErros();

    if (!this.formRota.cliente_id)
      this.erros.cliente = 'Selecione um cliente';

    if (!this.formRota.endereco_inicio.trim())
      this.erros.endereco_inicio = 'Informe o endereço inicial';

    if (!this.formRota.endereco_fim.trim())
      this.erros.endereco_fim = 'Informe o endereço final';

    if (!this.formRota.tipo_entrega)
      this.erros.tipo_entrega = 'Selecione o tipo';

    if (!this.formRota.data_rota)
      this.erros.data_rota = 'Informe a data da rota';

    if (!this.formRota.valor)
      this.erros.valor = 'Informe o valor';

    if (Object.keys(this.erros).length === 0) {
      this.step = 2;
    }
  }

  voltar(): void {
    this.limparErros();
    this.step = 1;
  }

  fechar(): void {
    this.close.emit();
  }

  // ========================
  // SALVAR
  // ========================
  salvar(): void {
    if (this.salvando) return;
    this.salvando = true;

    this.limparErros();

    if (!this.formServico.funcionario_id)
      this.erros.funcionario = 'Selecione um funcionário';

    if (!this.formServico.solicitante_nome.trim())
      this.erros.solicitante = 'Informe o solicitante';

    if (Object.keys(this.erros).length > 0) {
      this.salvando = false;
      return;
    }

    const payloadRota: Partial<Rota> = {
      cliente_id: this.formRota.cliente_id,
      endereco_inicio: this.formRota.endereco_inicio,
      endereco_fim: this.formRota.endereco_fim,
      tipo_entrega: this.formRota.tipo_entrega,
      valor: this.formatters.converterValorParaNumero(this.formRota.valor),
      data_rota: this.formRota.data_rota
    };

    this.rotaService.updateRota(this.rota.id!, payloadRota).subscribe({
      next: res => {
        const rotaAtualizada = res.data;
        if (!rotaAtualizada) {
          this.salvando = false;
          return;
        }

        const payloadServico: Partial<Servico> = {
          funcionario_id: this.formServico.funcionario_id ?? undefined,
          solicitante_nome: this.formServico.solicitante_nome,
          observacao: this.formServico.observacao
        };

      if (this.servico?.id) {
        this.servicoService
          .updateServico(this.servico.id, payloadServico)
          .subscribe({
            next: (servicoAtualizado) => {
              this.snackbar.success('Serviço atualizado com sucesso.');
              this.update.emit({
                rota: rotaAtualizada,
                servico: servicoAtualizado
              });
              this.salvando = false;
              this.fechar();
            },
            error: (err) => {
              this.salvando = false;
              ErrorHandlerHelper.tratarErro(
                err,
                this.snackbar,
                'Erro ao atualizar serviço.'
              );
            }
          });
      } else {
          this.update.emit({ rota: rotaAtualizada });
          this.salvando = false;
          this.fechar();
        }
      },
      error: () => (this.salvando = false)
    });
  }

  // ========================
  // UTIL
  // ========================
  limparErros(): void {
    this.erros = {};
  }

onValorInput(event: Event): void {
  const input = event.target as HTMLInputElement;
  const formatado = this.formatters.formatarValorInput(input.value); // service cuida da formatação
  this.formRota.valor = formatado;
  input.value = formatado;
}


}
