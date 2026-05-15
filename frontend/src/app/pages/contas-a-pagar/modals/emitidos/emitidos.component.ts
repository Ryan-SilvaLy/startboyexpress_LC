import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ServicoService } from '../../../../services/servico.service';
import { FormattersService } from '../../../../shared/utils/formatters.service';

@Component({
  selector: 'app-emitidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './emitidos.component.html',
  styleUrls: ['./emitidos.component.scss']
})
export class EmitidosComponent implements OnInit {

  grupos: any[] = []; // todos os recibos
  gruposFiltrados: any[] = []; // para filtro
  filtroCliente = '';
  filtroStatus: 'todos' | 'recibo_gerado' | 'pago' = 'recibo_gerado';
  grupoExpandido: string | null = null;

  constructor(private http: HttpClient, 
    private router: Router,
    private servicoService: ServicoService,
    public formatters: FormattersService,
  ) {}

  ngOnInit(): void {
    this.buscarServicosAgrupados();
  }

  buscarServicosAgrupados() {
    this.servicoService.getRecibos().subscribe(res => {
      this.grupos = res.data;
      console.log(this.grupos);
      this.aplicarFiltros();
    });
  }


  aplicarFiltros() {
    this.gruposFiltrados = this.grupos.filter(grupo => {
      const matchCliente =
        !this.filtroCliente ||
        grupo.cliente.nome.toLowerCase().includes(this.filtroCliente.toLowerCase());
      const matchStatus =
        this.filtroStatus === 'todos' || grupo.status === this.filtroStatus;
      return matchCliente && matchStatus;
    });
  }

  toggleGrupo(numeroRecibo: string) {
    this.grupoExpandido =
      this.grupoExpandido === numeroRecibo ? null : numeroRecibo;
  }

  // ================= BOTÃO VOLTAR =================
  voltar() {
    this.router.navigate(['/contas-a-pagar']);
  }
}
