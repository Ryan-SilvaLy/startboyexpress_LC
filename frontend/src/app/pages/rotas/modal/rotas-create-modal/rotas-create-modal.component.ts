import { Component, EventEmitter, Output, OnInit, ElementRef, HostListener, ViewChild  } from '@angular/core';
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
  selector: 'app-rotas-create-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rotas-create-modal.component.html',
  styleUrls: ['./rotas-create-modal.component.scss']
})
export class RotasCreateModalComponent implements OnInit {

  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<{ rota: Rota, servico: Servico }>();
   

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

  clienteBusca = '';
  clientesFiltrados: Cliente[] = [];
  mostrarDropdown = false;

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

// 165 bairros

bairros: string[] = [
  "Abolição", "Acari", "Água Santa", "Alto da Boa Vista", "Anchieta",
  "Andaraí", "Anil", "Bancários", "Bangu", "Barra da Tijuca",
  "Barra de Guaratiba", "Barros Filho", "Benfica", "Bento Ribeiro", "Bonsucesso",
  "Botafogo", "Brás de Pina", "Cachambi", "Cacuia", "Caju",
  "Camorim", "Campinho", "Campo dos Afonsos", "Campo Grande", "Cascadura",
  "Catete", "Catumbi", "Cavalcanti", "Centro", "Cidade de Deus",
  "Cidade Nova", "Cidade Universitária", "Cocotá", "Coelho Neto", "Colégio",
  "Complexo do Alemão", "Copacabana", "Cordovil", "Cosme Velho", "Cosmos",
  "Costa Barros", "Curicica", "Caju", "Del Castilho", "Deodoro",
  "Encantado", "Engenheiro Leal", "Engenho da Rainha", "Engenho de Dentro", "Engenho Novo",
  "Estácio", "Fagundes Varela", "Freguesia (Jacarepaguá)", "Freguesia (Ilha do Governador)", "Galeão",
  "Gamboa", "Gardênia Azul", "Gávea", "Gericinó", "Glória",
  "Grajaú", "Grumari", "Guadalupe", "Guaratiba", "Higienópolis",
  "Honório Gurgel", "Humaitá", "Irajá", "Inhaúma", "Inhoaíba",
  "Ipanema", "Itanhangá", "Jacaré", "Jacarepaguá", "Jacarezinho",
  "Jardim América", "Jardim Botânico", "Jardim Carioca", "Jardim Guanabara", "Jardim Sulacap",
  "Joá", "Lagoa", "Lapa", "Laranjeiras", "Lauro Sodré",
  "Leblon", "Leme", "Lins de Vasconcelos", "Madureira", "Magalhães Bastos",
  "Mangueira", "Manguinhos", "Maracanã", "Maré", "Marechal Hermes",
  "Maria da Graça", "Méier", "Moneró", "Olaria", "Osvaldo Cruz",
  "Paciência", "Padre Miguel", "Paquetá", "Parada de Lucas", "Parque Anchieta",
  "Parque Colúmbia", "Pechincha", "Pedra de Guaratiba", "Pilares", "Piedade",
  "Pitangueiras", "Praça da Bandeira", "Praça Seca", "Praia da Bandeira", "Portuguesa",
  "Quintino Bocaiuva", "Realengo", "Recreio dos Bandeirantes", "Riachuelo", "Ribeira",
  "Ricardo de Albuquerque", "Rio Comprido", "Rocha", "Rocha Miranda", "Rocinha",
  "Sampaio", "Santa Cruz", "Santa Teresa", "Santíssimo", "Santo Cristo",
  "São Conrado", "São Francisco Xavier", "Saúde", "Senador Camará", "Senador Vasconcelos",
  "Sepetiba", "Serra Grande", "Tanque", "Taquara", "Tauá",
  "Tijuca", "Tomás Coelho", "Todos os Santos", "Turiaçu", "Urca",
  "Usina", "Vargem Grande", "Vargem Pequena", "Vasco da Gama", "Vaz Lobo",
  "Vila Cosmos", "Vila da Penha", "Vila Isabel", "Vila Kennedy", "Vila Militar",
  "Vila Mimosa", "Vila Valqueire", "Vista Alegre", "Zumbi"
];
// Detecta clique no documento
@HostListener('document:click', ['$event'])
onClickFora(event: MouseEvent) {
  const alvo = event.target as HTMLElement;

  // Dropdown de cliente
  if (
    this.mostrarDropdown && // sua variável atual que controla o cliente
    !alvo.closest('input[name="cliente_nome"]') && // input do cliente
    !alvo.closest('ul') // dropdown da lista de clientes
  ) {
    this.mostrarDropdown = false;
  }

  // Dropdown de origem
  if (
    this.mostrarDropdownOrigem &&
    !alvo.closest('input[name="endereco_inicio"]') &&
    !alvo.closest('ul')
  ) {
    this.mostrarDropdownOrigem = false;
  }

  // Dropdown de destino
  if (
    this.mostrarDropdownDestino &&
    !alvo.closest('input[name="endereco_fim"]') &&
    !alvo.closest('ul')
  ) {
    this.mostrarDropdownDestino = false;
  }
}


bairrosOrigemFiltrados: string[] = [];
bairrosDestinoFiltrados: string[] = [];

mostrarDropdownOrigem = false;
mostrarDropdownDestino = false;

// Filtrar bairros
filtrarBairrosOrigem(value: string) {
  this.bairrosOrigemFiltrados = this.bairros.filter(b =>
    b.toLowerCase().includes(value.toLowerCase())
  );
  this.mostrarDropdownOrigem = this.bairrosOrigemFiltrados.length > 0;
}

filtrarBairrosDestino(value: string) {
  this.bairrosDestinoFiltrados = this.bairros.filter(b =>
    b.toLowerCase().includes(value.toLowerCase())
  );
  this.mostrarDropdownDestino = this.bairrosDestinoFiltrados.length > 0;
}

selecionarBairroOrigem(bairro: string) {
  this.formRota.endereco_inicio = bairro;
  this.mostrarDropdownOrigem = false;
}

selecionarBairroDestino(bairro: string) {
  this.formRota.endereco_fim = bairro;
  this.mostrarDropdownDestino = false;
}





  ngOnInit(): void {
    this.carregarSelects();
  }

  // 🔹 AQUI ESTÁ A REGRA CORRETA
  carregarSelects(): void {
    this.clienteService.getClientes().subscribe({
      next: data => this.clientes = data
    });

    this.funcionarioService.getFuncionarios().subscribe({
      next: data => {
        // 🔒 REMOVE FUNCIONÁRIOS DESLIGADOS
        this.funcionarios = data.filter(f =>
          f.data_desligamento === null ||
          f.data_desligamento === undefined ||
          f.data_desligamento === '' ||
          f.data_desligamento === '0000-00-00' ||
          f.data_desligamento === '0000-00-00 00:00:00'
        );
      }
    });
  }

  abrirDropdownClientes(): void {
    this.clientesFiltrados = [...this.clientes];
    this.mostrarDropdown = true;
  }

  //FILTRO DE BUSCA DENTRO DO SELECT DO CAMPO CLIENTE//
  onClienteBuscaChange(): void {
  // 🔹 limpa erro assim que o usuário interagir
  if (this.erros.cliente) {
    delete this.erros.cliente;
  }

  const busca = this.clienteBusca.toLowerCase();

  this.clientesFiltrados = this.clientes.filter(c =>
    c.nome_cliente.toLowerCase().includes(busca)
  );

  this.mostrarDropdown = true;
}


  selecionarCliente(cliente: Cliente): void {
    this.formRota.cliente_id = cliente.id;
    this.clienteBusca = cliente.nome_cliente;
    this.mostrarDropdown = false;
  }

  avancar(): void {
    this.limparErros();

    const clienteSelecionado = this.clientes.find(
      c => c.nome_cliente === this.clienteBusca
    );

    if (!clienteSelecionado) {
      this.erros.cliente = 'Selecione um cliente da lista';
      return;
    }

    this.formRota.cliente_id = clienteSelecionado.id;

    if (!this.formRota.endereco_inicio.trim())
      this.erros.endereco_inicio = 'Informe o endereço inicial';

    if (!this.formRota.endereco_fim.trim())
      this.erros.endereco_fim = 'Informe o endereço final';

    if (!this.formRota.tipo_entrega)
      this.erros.tipo_entrega = 'Selecione o tipo de entrega';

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

    this.rotaService.createRota(payloadRota).subscribe({
      next: (res) => {
        const rotaCriada = res.data;
        if (!rotaCriada?.id) {
          this.salvando = false;
          return;
        }

        const payloadServico: Partial<Servico> = {
          rota_id: rotaCriada.id,
          cliente_id: rotaCriada.cliente_id ?? 0,
          funcionario_id: this.formServico.funcionario_id ?? undefined,
          solicitante_nome: this.formServico.solicitante_nome,
          observacao: this.formServico.observacao
        };
        this.servicoService.createServico(payloadServico).subscribe({
          next: (servicoCriado) => {
            this.snackbar.success('Serviço criado com sucesso.');
            this.create.emit({ rota: rotaCriada, servico: servicoCriado });
            this.fechar();
          },
          error: (err) => {
            this.salvando = false;
            ErrorHandlerHelper.tratarErro(
              err,
              this.snackbar,
              'Erro ao criar serviço.'
            );
          }
        });
      },
      error: () => this.salvando = false
    });
  }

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
