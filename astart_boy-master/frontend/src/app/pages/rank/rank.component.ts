import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicoService } from '../../services/servico.service';
import { Servico } from '../../models/servico.model';

interface RankItem {
  id: number;
  nome: string;
  total: number;
  valorTotal: number;
}

@Component({
  selector: 'app-rank',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rank.component.html',
})
export class RankComponent implements OnInit {

  view: 'motoboys' | 'clientes' = 'motoboys';

  rankingMotoboys: RankItem[] = [];
  rankingClientes: RankItem[] = [];

  servicos: Servico[] = [];
  servicosFiltrados: Servico[] = [];

  loading = true;

  // ===================== FILTROS =====================
  startDate!: string;
  endDate!: string;

  // ===================== FATURAMENTO =====================
  faturamentoPeriodo: 'dia' | 'semana' | 'mensal' | 'anual' | 'total' = 'total';
  faturamentoTotal = 0;
  faturamentoMedia = 0;
  totalServicos = 0;

  constructor(private servicoService: ServicoService) {}

  // ===================== INIT =====================
  ngOnInit(): void {
    const hoje = new Date();
    const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

    this.startDate = primeiroDia.toISOString().split('T')[0];
    this.endDate = ultimoDia.toISOString().split('T')[0];

    this.servicoService.getServicos().subscribe({
      next: (res) => {
        this.servicos = res.data || [];
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  // ===================== FILTRO =====================
  applyFilter(): void {
    const filtrados = this.servicos.filter(s => {
      if (s.status !== 'concluido') return false;
      if (!s.created_at) return false;

      const data = new Date(s.created_at);
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);

      return data >= start && data <= end;
    });

    this.servicosFiltrados = filtrados;

    this.rankingMotoboys = this.buildRankMotoboys(filtrados);
    this.rankingClientes = this.buildRankClientes(filtrados);

    this.calcularFaturamento();
  }

  // ===================== FATURAMENTO =====================
calcularFaturamento(): void {
  let servicos = [...this.servicosFiltrados];
  const hoje = new Date();

  // Zerar horas para comparação correta
  const inicioHoje = new Date(hoje);
  inicioHoje.setHours(0, 0, 0, 0);

  const fimHoje = new Date(hoje);
  fimHoje.setHours(23, 59, 59, 999);

  if (this.faturamentoPeriodo === 'dia') {
    servicos = servicos.filter(s => {
      const d = new Date(s.created_at!);
      return d >= inicioHoje && d <= fimHoje;
    });
  }

  if (this.faturamentoPeriodo === 'semana') {
    const inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - hoje.getDay());
    inicioSemana.setHours(0, 0, 0, 0);

    const fimSemana = new Date(inicioSemana);
    fimSemana.setDate(inicioSemana.getDate() + 6);
    fimSemana.setHours(23, 59, 59, 999);

    servicos = servicos.filter(s => {
      const d = new Date(s.created_at!);
      return d >= inicioSemana && d <= fimSemana;
    });
  }

  if (this.faturamentoPeriodo === 'mensal') {
    servicos = servicos.filter(s => {
      const d = new Date(s.created_at!);
      return d.getMonth() === hoje.getMonth() &&
             d.getFullYear() === hoje.getFullYear();
    });
  }

  if (this.faturamentoPeriodo === 'anual') {
    servicos = servicos.filter(s => {
      const d = new Date(s.created_at!);
      return d.getFullYear() === hoje.getFullYear();
    });
  }

  let total = 0;
  const rotasContabilizadas = new Set<number>();

  servicos.forEach(s => {
    if (!s.rota) return;

    const rotaId = s.rota.id;
    if (rotaId === undefined || rotaId === null) return;
    if (rotasContabilizadas.has(rotaId)) return;

    rotasContabilizadas.add(rotaId);
    total += Number(s.rota.valor || 0);
  });

  this.totalServicos = servicos.length;
  this.faturamentoTotal = total;
  this.faturamentoMedia = this.totalServicos
    ? total / this.totalServicos
    : 0;
}

  // ===================== RANK MOTOBYS =====================
  private buildRankMotoboys(servicos: Servico[]): RankItem[] {
    const map = new Map<number, RankItem & { rotasIds: Set<number> }>();

    servicos.forEach(s => {
      if (!s.funcionario || !s.rota) return;

      const rotaId = s.rota.id;
      if (rotaId === undefined || rotaId === null) return;

      const id = s.funcionario_id;
      const valorRota = Number(s.rota.valor || 0);

      if (!map.has(id)) {
        map.set(id, {
          id,
          nome: s.funcionario.nome_completo ?? 'Sem nome',
          total: 0,
          valorTotal: 0,
          rotasIds: new Set<number>()
        });
      }

      const item = map.get(id)!;
      item.total++;
      if (!item.rotasIds.has(rotaId)) {
        item.valorTotal += valorRota;
        item.rotasIds.add(rotaId);
      }
    });

    return Array.from(map.values())
      .map(({ rotasIds, ...rest }) => rest)
      .sort((a, b) => b.valorTotal - a.valorTotal);
  }

  // ===================== RANK CLIENTES =====================
  private buildRankClientes(servicos: Servico[]): RankItem[] {
    const map = new Map<number, RankItem & { rotasIds: Set<number> }>();

    servicos.forEach(s => {
      if (!s.cliente || !s.rota) return;

      const rotaId = s.rota.id;
      if (rotaId === undefined || rotaId === null) return;

      const id = s.cliente_id;
      const valorRota = Number(s.rota.valor || 0);

      if (!map.has(id)) {
        map.set(id, {
          id,
          nome: s.cliente.nome_cliente ?? 'Sem nome',
          total: 0,
          valorTotal: 0,
          rotasIds: new Set<number>()
        });
      }

      const item = map.get(id)!;
      item.total++;
      if (!item.rotasIds.has(rotaId)) {
        item.valorTotal += valorRota;
        item.rotasIds.add(rotaId);
      }
    });

    return Array.from(map.values())
      .map(({ rotasIds, ...rest }) => rest)
      .sort((a, b) => b.valorTotal - a.valorTotal);
  }

  // ===================== TROFÉUS =====================
  getTrophy(i: number): { icon: string; bg: string; text: string } | null {
    switch (i) {
      case 0: return { icon: '🏆', bg: 'bg-yellow-100', text: 'text-yellow-600' };
      case 1: return { icon: '🥈', bg: 'bg-gray-100', text: 'text-gray-500' };
      case 2: return { icon: '🥉', bg: 'bg-orange-100', text: 'text-orange-600' };
      default: return null;
    }
  }
}
