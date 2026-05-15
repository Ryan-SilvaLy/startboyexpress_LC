@php
    $valorServico   = $recibo['valor_servicos'] ?? 0;
    $descontos      = $recibo['descontos'] ?? 0;
    $outrasDespesas = $recibo['outras_despesas'] ?? 0;
    $total          = $recibo['total'] ?? 0;

    // ================= LOGO BASE64 (Render-safe) =================
$logoBase64 = null;

try {
    $logoPath = public_path('images/logo_alta_resolucao.png');

    if (file_exists($logoPath) && is_readable($logoPath)) {
        $data = file_get_contents($logoPath);

        if ($data !== false) {
            $type = pathinfo($logoPath, PATHINFO_EXTENSION);
            $logoBase64 = 'data:image/' . $type . ';base64,' . base64_encode($data);
        }
    }
} catch (\Throwable $e) {
    $logoBase64 = null;
}
@endphp


<!DOCTYPE html>
<html lang="pt-br">
<head>
<meta charset="UTF-8">

<style>
@page {
    margin-top: 3mm;
}

body {
    margin: 0;
    padding: 0;
}

</style>


<style>
body {
    font-family: DejaVu Sans;
    font-size: 11px;
    color: #000;
}

/* ================= CABEÇALHO ================= */
.header table,
.header tr,
.header td {
    border: none !important;
    padding: 0 !important;
    border-collapse: collapse;
}

.header {
    margin-bottom: 0;
}
.bloco-logo-recibo {
  position: relative;
  height: 115px;      /* 👈 container mínimo real */
  margin-bottom: 4px;
}

/* LOGO */
.logo-central {
  position: absolute;
  top: -8px;          /* 👈 sobe logo */
  left: 50%;
  transform: translateX(-50%);
}

.logo-central img {
  height: 150px;
  max-width: 260px;
}

/* RECIBO */
.info-recibo {
  position: absolute;
  bottom: 0;          /* 👈 encosta no destinatário */
  left: 0;
  font-size: 10px;
  line-height: 1;
}

.info-recibo * {
  margin: 0;
}
.recibo-numero {
  font-size: 20PX;      /* maior, mas elegante */
  font-weight: 800;       /* bem forte */
  color: #000;            /* preto real */
  letter-spacing: 0.2px; /* ajuda na leitura */
}
.recibo-data{
    font-size: 12PX;
}


/* ================= BOX PADRÃO ================= */
.box {
    padding: 10px;
    margin-top: 20px;
    border: 1px solid #ccc;
    border-radius: 8px;
}

/* ================= DESTINATÁRIO ================= */
.nf-celulas {
    border: 1px solid #000;
    margin-top: 10px;
}

.nf-celulas-title {
    font-size: 10px;
    font-weight: bold;
    padding: 4px 6px;
    border-bottom: 1px solid #000;
}

.nf-celulas table {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.5px;
}

.nf-celulas td {
    border: 1px solid #000;
    padding: 3px 5px;
}

.label {
    font-size: 8px;
    font-weight: bold;
    display: block;
}

/* ================= TABELAS ================= */
table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
}

th, td {
    border: 1px solid #000;
    padding: 3px;
}

th {
    background: #eee;
    text-align: center;
}

.right { text-align: right; }
.center { text-align: center; }

.vencimento {
    font-size: 14px;
    color: red;
    text-align: right;
}

/* ===== SOMENTE REMETENTE ===== */
.remetente-compacto {
  margin-top: 0 !important;
  padding-top: 0 !important;
}


.remetente-compacto .nf-celulas-title {
 margin-top: 0 !important;
  font-size: 10px;
  line-height: 1;
}

.remetente-compacto table {
  font-size: 9px;
  line-height: 1;
}

.remetente-compacto table td {
  padding: 1px 3px;
  vertical-align: top;
}

.remetente-compacto .label {
  display: inline;
  font-size: 8px;
  font-weight: bold;
  margin-right: 4px;
}


</style>
</head>

<body>


<div class="bloco-logo-recibo">

  <div class="logo-central">
    @if($logoBase64)
      <img src="{{ $logoBase64 }}" alt="Logo">
    @endif
  </div>

  <div class="info-recibo">
    <div class="recibo-numero">
      RECIBO Nº {{ $recibo['numero_recibo'] ?? '-' }}
    </div>
    <div class="recibo-data">
      Data de emissão:
      {{ isset($recibo['data_recibo'])
        ? \Carbon\Carbon::parse($recibo['data_recibo'])->format('d/m/Y')
        : '-' }}
    </div>
  </div>

</div>

<!-- ===== REMETENTE ===== -->
<div class="nf-celulas remetente-compacto">

  <div class="nf-celulas-title">DADOS DO REMETENTE</div>

  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td colspan="4">
        <span class="label">RAZÃO SOCIAL:</span>
        START BOY SERVIÇOS
      </td>

      <td colspan="2">
        <span class="label">CNPJ:</span>
        11.972.068/0001-59
      </td>

      <td colspan="2">
        <span class="label">INSCRIÇÃO:</span>
        -
      </td>
    </tr>

    <tr>
      <td colspan="4">
        <span class="label">ENDEREÇO:</span>
        CARLOS MATTOSO CORREA, 425, BENFICA
      </td>

      <td colspan="2">
        <span class="label">CEP:</span>
        20930-491
      </td>

      <td colspan="2" style="word-break:break-all;">
        <span class="label">EMAIL:</span>
        RODRIGODOSANJOS44@YAHOO.COM
      </td>
    </tr>
  </table>

</div>


<!-- ================= DESTINATÁRIO ================= -->
<div class="nf-celulas">
  <div class="nf-celulas-title">DADOS DO DESTINATÁRIO</div>
  <table>
    <tr>
      <td width="65%">
        <span class="label">NOME / RAZÃO SOCIAL</span>
        {{ $recibo['cliente']->nome_cliente ?? '-' }}
      </td>
      <td width="35%">
        <span class="label">CNPJ</span>
        {{ isset($recibo['cliente']->cnpj) ? preg_replace('/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/', '$1.$2.$3/$4-$5', $recibo['cliente']->cnpj) : '-' }}
      </td>
    </tr>
    <tr>
      <td width="70%">
        <span class="label">ENDEREÇO</span>
        {{ $recibo['cliente']->endereco ?? '-' }}
      </td>
      <td width="30%">
        <span class="label">INSCRIÇÃO ESTADUAL</span>
        {{ $recibo['cliente']->inscricao_estadual ?? '-' }}
      </td>
    </tr>
    <tr>
      <td width="50%">
        <span class="label">CIDADE / UF</span>
        {{ $recibo['cliente']->cidade ?? '-' }} / {{ $recibo['cliente']->estado ?? '-' }}
      </td>
      <td width="50%">
        <span class="label">CEP / TELEFONE</span>
        {{ isset($recibo['cliente']->cep) ? preg_replace('/(\d{5})(\d{3})/', '$1-$2', $recibo['cliente']->cep) : '-' }} — 
        {{ isset($recibo['cliente']->telefone_principal) ? preg_replace('/(\d{2})(\d{5})(\d{4})/', '($1) $2-$3', $recibo['cliente']->telefone_principal) : '-' }}
      </td>
    </tr>
  </table>
</div>

<!-- ================= SERVIÇOS ================= -->
<table>
<thead>
<tr>
<th width="12%">DATA DA ROTA</th>
<th>DISCRIMINAÇÃO DOS SERVIÇOS</th>
<th width="20%">SOLICITANTE</th>
<th width="15%">VALOR</th>
</tr>
</thead>
<tbody>

@forelse($recibo['servicos'] ?? [] as $servico)
<tr>
<td class="center">
{{ optional($servico->rota)->data_rota
    ? \Carbon\Carbon::parse($servico->rota->data_rota)->format('d/m/Y')
    : '-' }}
</td>
<td>
{{ $servico->rota->endereco_inicio ?? '' }} /
{{ $servico->rota->endereco_fim ?? '' }}
@if(!empty($servico->observacao))
  <span style="font-size:8.5px;"> — <em>{{ $servico->observacao }}</em></span>
@endif
</td>
<td class="center">{{ $servico->solicitante_nome ?? '-' }}</td>
<td class="right">
R$ {{ number_format($servico->rota->valor ?? 0, 2, ',', '.') }}
</td>
</tr>
@empty
<tr>
<td colspan="4" class="center">Nenhum serviço registrado</td>
</tr>
@endforelse

<tr style="font-weight:bold;">
<td></td>
<td class="right">
Valor do serviço<br>
R$ {{ number_format($valorServico, 2, ',', '.') }}
</td>
<td class="right">
Outras despesas<br>
R$ {{ number_format($outrasDespesas - $descontos, 2, ',', '.') }}
</td>
<td class="right">
Total a pagar<br>
R$ {{ number_format($total, 2, ',', '.') }}
</td>
</tr>

</tbody>
</table>

@if(!empty($recibo['dados_bancarios']))
<div class="box">
<strong>DADOS PARA DEPÓSITO</strong><br>
Banco: {{ $recibo['dados_bancarios']->nome_conta ?? '-' }}<br>
PIX: {{ $recibo['dados_bancarios']->pix ?? '-' }}<br>
Agência: {{ $recibo['dados_bancarios']->agencia ?? '-' }}<br>
Conta: {{ $recibo['dados_bancarios']->conta_corrente ?? '-' }}<br>
Favorecido: {{ $recibo['dados_bancarios']->correntista ?? '-' }}

<p class="vencimento">
<strong>Data de Vencimento:</strong>
{{ isset($recibo['data_pagamento']) ? \Carbon\Carbon::parse($recibo['data_pagamento'])->format('d/m/Y') : '-' }}
</p>
</div>
@endif

</body>
</html>