<?php

namespace App\Http\Controllers;

use App\Models\Servico;
use App\Models\DadosBancarios;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\JsonResponse;
use Barryvdh\DomPDF\Facade\Pdf;


class ServicoController extends Controller
{
    /**
     * Listar todos os serviços
     */
    public function index()
    {
        $servicos = Servico::with([
            'rota',
            'cliente',
            'funcionario'
        ])->get();

        return response()->json([
            'status' => 'success',
            'data' => $servicos
        ]);
    }

    /**
     * Criar novo serviço
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'rota_id'           => 'required|exists:rotas,id',
                'cliente_id'        => 'required|exists:clientes,id',
                'funcionario_id'    => 'required|exists:funcionarios,id',
                'solicitante_nome'  => 'required|string|max:255',
                'observacao'        => 'nullable|string',
                'status'            => 'nullable|in:pendente,concluido,cancelado',
            ]);

            $servico = Servico::create($validated);

            $servico->load([
                'rota',
                'cliente',
                'funcionario'
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Serviço criado com sucesso!',
                'data' => $servico
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => 'validation_error',
                'errors' => $e->errors(),
            ], 422);

        } catch (\Throwable $e) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Erro ao criar serviço',
                'error'   => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ], 500);
        }
    }

    /**
     * Mostrar serviço específico
     */
    public function show($id)
    {
        $servico = Servico::with([
            'rota',
            'cliente',
            'funcionario'
        ])->find($id);

        if (!$servico) {
            return response()->json([
                'status' => 'error',
                'message' => 'Serviço não encontrado.'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $servico
        ]);
    }

    /**
     * Atualizar serviço
     */
    public function update(Request $request, $id)
    {
        $servico = Servico::find($id);

        if (!$servico) {
            return response()->json([
                'status' => 'error',
                'message' => 'Serviço não encontrado.'
            ], 404);
        }

        $validated = $request->validate([
            'rota_id'           => 'exists:rotas,id',
            'cliente_id'        => 'exists:clientes,id',
            'funcionario_id'    => 'exists:funcionarios,id',
            'solicitante_nome'  => 'string|max:255',
            'observacao'        => 'nullable|string',
            'status'            => 'in:pendente,concluido,cancelado',
        ]);

        if (
            isset($validated['status']) &&
            $validated['status'] === $servico->status
        ) {
            return response()->json([
                'status'  => 'warning',
                'message' => 'O status informado é o mesmo que o status atual do serviço.'
            ], 422);
        }

        // REGRA DE CONCLUSÃO DO SERVIÇO
        if (
            isset($validated['status']) &&
            $validated['status'] === 'concluido' &&
            $servico->a_pagar === null
        ) {
            $validated['a_pagar'] = 'pendente';
        }

        $servico->update($validated);

        $servico->load([
            'rota',
            'cliente',
            'funcionario'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Serviço atualizado com sucesso!',
            'data' => $servico
        ]);
    }

    /**
     * Deletar serviço
     */
    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $servico = Servico::findOrFail($id);

            $servico->delete(); // deleta o serviço e a rota

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Serviço removido com sucesso!'
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Serviço não encontrado.'
            ], 404);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Erro ao remover serviço.'
            ], 500);
        }
    }

    private function gerarNumeroRecibo(): string
    {
        $driver = DB::getDriverName();

        if ($driver === 'pgsql') {
            $numero = DB::selectOne("SELECT nextval('recibo_numero_seq') as numero")->numero;
        } else {
            $maxNumero = DB::table('servicos')
                ->whereNotNull('numero_recibo')
                ->selectRaw("MAX(CAST(numero_recibo AS INTEGER)) as max_numero")
                ->value('max_numero');

            $numero = $maxNumero ? intval($maxNumero) + 1 : 1;
        }

        return str_pad($numero, 6, '0', STR_PAD_LEFT);
    }

    public function gerarRecibo(Request $request)
    {
        try {
            
            $validated = $request->validate([
                'servicos'   => 'required|array|min:1',
                'servicos.*' => 'exists:servicos,id',

                'dados_bancarios_id' => 'required|exists:dados_bancarios,id',

                'data_pagamento'  => 'nullable|date',
                'descontos'       => 'nullable|numeric|min:0',
                'outras_despesas' => 'nullable|numeric|min:0',
            ]);
            
            return DB::transaction(function () use ($validated) {

                $servicos = Servico::whereIn('id', $validated['servicos'])
                    ->lockForUpdate()
                    ->get();

                if ($servicos->count() !== count($validated['servicos'])) {
                    abort(404, 'Um ou mais serviços não foram encontrados.');
                }

                $clienteId = $servicos->first()->cliente_id;

                foreach ($servicos as $servico) {
                    if ($servico->cliente_id !== $clienteId) {
                        abort(422, 'Todos os serviços do recibo devem pertencer ao mesmo cliente.');
                    }
                }

                foreach ($servicos as $servico) {
                    if ($servico->status !== 'concluido') {
                        abort(422, "Serviço {$servico->id} não está concluído.");
                    }

                    if ($servico->a_pagar !== 'pendente') {
                        abort(422, "Serviço {$servico->id} não está pendente de pagamento.");
                    }

                    if ($servico->numero_recibo !== null) {
                        abort(422, "Serviço {$servico->id} já possui recibo.");
                    }
                }

                $dadosBancarios = DadosBancarios::lockForUpdate()
                ->findOrFail($validated['dados_bancarios_id']);

                $numeroRecibo = $this->gerarNumeroRecibo();
                $dataRecibo   = now();

                Servico::whereIn('id', $validated['servicos'])
                    ->update([
                        'numero_recibo'   => $numeroRecibo,
                        'data_recibo'     => $dataRecibo,
                        'a_pagar'         => 'recibo_gerado',
        
                        'dados_bancarios_id' => $dadosBancarios->id,


                        'data_pagamento'  => $validated['data_pagamento'] ?? null,
                        'descontos'       => $validated['descontos'] ?? 0,
                        'outras_despesas' => $validated['outras_despesas'] ?? 0,
                    ]);

                return response()->json([
                    'status' => 'success',
                    'message' => 'Recibo gerado com sucesso.',
                    'recibo' => [
                        'numero'   => $numeroRecibo,
                        'data'     => $dataRecibo,
                                'dados_bancarios' => [
                                    'id'           => $dadosBancarios->id,
                                    'nome_conta'   => $dadosBancarios->nome_conta,
                                    'pix'          => $dadosBancarios->pix,
                                    'agencia'      => $dadosBancarios->agencia,
                                    'conta'        => $dadosBancarios->conta_corrente,
                                    'correntista'  => $dadosBancarios->correntista,
                                ],
                        'servicos' => $servicos->pluck('id'),
                    ]
                ], 201);
            });

        } catch (QueryException $e) {

            return response()->json([
                'status' => 'error',
                'message' => 'Erro de banco de dados.',
                'error' => $e->getMessage()
            ], 500);

        } catch (\Throwable $e) {

            return response()->json([
                'status' => 'error',
                'message' => 'Erro inesperado ao gerar recibo.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getConcluidos()
    {
        try {
            $servicos = Servico::with([
                'rota',
                'cliente',
                'funcionario'
            ])->where('status', 'concluido')->get();

            Log::info('Serviços concluidos:', $servicos->toArray());

            return response()->json([
                'status' => 'success',
                'data' => $servicos
            ]);
        } catch (\Exception $e) {
            Log::error('Erro ao buscar serviços concluidos: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function getRecibos(): JsonResponse
    {
        try {

            $servicos = Servico::with(['cliente', 'rota', 'dadosBancarios', 'funcionario'])
                ->whereIn('a_pagar', ['recibo_gerado', 'pago'])
                ->whereNotNull('numero_recibo')
                ->orderBy('data_recibo', 'desc')
                ->get();

            if ($servicos->isEmpty()) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Nenhum recibo encontrado.',
                    'data' => []
                ], 200);
            }

            $recibos = $servicos
                ->groupBy('numero_recibo')
                ->map(function ($grupo) {

                    $primeiro = $grupo->first();
                    $dadosBancarios = $primeiro->dadosBancarios;

                    $totalServicos = $grupo->sum(
                        fn ($s) => (float) ($s->rota->valor ?? 0)
                    );

                    $descontos = (float) ($primeiro->descontos ?? 0);
                    $outrasDespesas = (float) ($primeiro->outras_despesas ?? 0);

                    return [
                        'numero_recibo' => $primeiro->numero_recibo,
                        'data_recibo'   => $primeiro->data_recibo,
                        'status'        => $grupo->contains(fn ($s) => $s->a_pagar === 'recibo_gerado')
                            ? 'recibo_gerado'
                            : 'pago',

                        'cliente' => [
                            'id'   => $primeiro->cliente->id ?? null,
                            'nome' => $primeiro->cliente->nome_cliente ?? 'Cliente não definido',
                        ],

                        'dados_bancarios' => $dadosBancarios ? [
                            'id'          => $dadosBancarios->id,
                            'nome_conta'  => $dadosBancarios->nome_conta,
                            'pix'         => $dadosBancarios->pix,
                            'agencia'     => $dadosBancarios->agencia,
                            'conta'       => $dadosBancarios->conta_corrente,
                            'correntista' => $dadosBancarios->correntista,
                        ] : null,

                        'total' => $totalServicos - $descontos + $outrasDespesas,

                        'servicos' => $grupo->values(),
                    ];
                })

                ->values();

            return response()->json([
                'status' => 'success',
                'data' => $recibos
            ], 200);

        } catch (QueryException $e) {

            return response()->json([
                'status' => 'error',
                'message' => 'Erro ao consultar recibos no banco de dados.',
                'error' => $e->getMessage()
            ], 500);

        } catch (\Throwable $e) {

            return response()->json([
                'status' => 'error',
                'message' => 'Erro inesperado ao buscar recibos.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getRecibosPorCliente(int $clienteId): JsonResponse
    {
        try {

            $servicos = Servico::with(['rota', 'cliente', 'dadosBancarios'])
                ->where('cliente_id', $clienteId)
                ->whereIn('a_pagar', ['recibo_gerado', 'pago'])
                ->whereNotNull('numero_recibo')
                ->orderBy('data_recibo', 'desc')
                ->get();

            if ($servicos->isEmpty()) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Nenhum recibo encontrado para este cliente.',
                    'data' => []
                ], 200);
            }

            $recibos = $servicos
                ->groupBy('numero_recibo')
                ->map(function ($grupo) {

                    $primeiro = $grupo->first();
                    
                    $dadosBancarios = $primeiro->dadosBancarios;

                    return [
                        'numero_recibo' => $primeiro->numero_recibo,
                        'data_recibo'   => $primeiro->data_recibo,
                        'status'        => $grupo->contains(fn ($s) => $s->a_pagar === 'recibo_gerado')
                            ? 'recibo_gerado'
                            : 'pago',
                        'dados_bancarios' => $dadosBancarios ? [
                                'id'          => $dadosBancarios->id,
                                'nome_conta'  => $dadosBancarios->nome_conta,
                                'pix'         => $dadosBancarios->pix,
                                'agencia'     => $dadosBancarios->agencia,
                                'conta'       => $dadosBancarios->conta_corrente,
                                'correntista' => $dadosBancarios->correntista,
                            ] : null,
                        'total' => $grupo->sum(fn ($s) => (float) ($s->rota->valor ?? 0)),
                        'servicos' => $grupo->values(),
                    ];
                })
                ->values();

            return response()->json([
                'status' => 'success',
                'data' => $recibos
            ], 200);

        } catch (QueryException $e) {

            return response()->json([
                'status' => 'error',
                'message' => 'Erro ao consultar recibos do cliente.',
                'error' => $e->getMessage()
            ], 500);

        } catch (\Throwable $e) {

            return response()->json([
                'status' => 'error',
                'message' => 'Erro inesperado ao buscar recibos do cliente.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    

    /**
 * Confirma o pagamento de um recibo.
 *
 * Este método realiza o pagamento de um recibo de forma lógica, ou seja,
 * o recibo não é uma entidade persistida no banco de dados, mas sim um
 * agrupamento de serviços que compartilham o mesmo `numero_recibo`.
 *
 * Ao ser chamado, o método:
 * - Localiza todos os serviços vinculados ao número do recibo informado;
 * - Atualiza todos esses serviços, alterando o campo `a_pagar` de
 *   `recibo_gerado` para `pago`;
 * - Registra a data e hora do pagamento no campo `data_pagamento`;
 * - Garante que a operação seja executada de forma atômica através de
 *   transação no banco de dados.
 *
 * O status do recibo é calculado dinamicamente em consultas posteriores,
 * sendo considerado `pago` apenas quando todos os serviços associados
 * estiverem com `a_pagar = 'pago'`.
 *
 * @param  string  $numero  Número do recibo a ser pago.
 * @return \Illuminate\Http\JsonResponse
 */

    public function pagar(string $numero): JsonResponse
    {
        try {
            DB::beginTransaction();

            $servicos = Servico::where('numero_recibo', $numero)
                ->where('a_pagar', 'recibo_gerado')
                ->get();

            if ($servicos->isEmpty()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Nenhum serviço pendente encontrado para este recibo.'
                ], 404);
            }

            Servico::where('numero_recibo', $numero)
                ->update([
                    'a_pagar' => 'pago',
                ]);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => "Recibo {$numero} pago com sucesso."
            ], 200);

        } catch (\Throwable $e) {

            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Erro ao confirmar pagamento do recibo.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
public function gerarPdf($numero)
{
    try {
        Log::info('[PDF] Início gerarPdf', [
            'numero' => $numero
        ]);

        $servicos = Servico::with([
            'cliente',
            'rota',
            'dadosBancarios'
        ])
        ->where('numero_recibo', $numero)
        ->get()
        ->sortBy(function ($s) {
            return optional($s->rota)->data_rota;
        });

        Log::info('[PDF] Serviços carregados', [
            'count' => $servicos->count()
        ]);

        if ($servicos->isEmpty()) {
            Log::warning('[PDF] Recibo não encontrado', [
                'numero' => $numero
            ]);
            abort(404, 'Recibo não encontrado');
        }

        $primeiro = $servicos->first();

        Log::info('[PDF] Primeiro serviço', [
            'id' => $primeiro->id ?? null
        ]);

        // Debug de rota
        foreach ($servicos as $s) {
            if (!$s->rota) {
                Log::error('[PDF] Serviço sem rota', [
                    'servico_id' => $s->id
                ]);
            }
        }

        $valorServicos = $servicos->sum(function ($s) {
            return (float) optional($s->rota)->valor ?? 0;
        });

        Log::info('[PDF] Valor serviços calculado', [
            'valor' => $valorServicos
        ]);

        $descontos = (float) ($primeiro->descontos ?? 0);
        $outrasDespesas = (float) ($primeiro->outras_despesas ?? 0);

        $totalFinal = $valorServicos - $descontos + $outrasDespesas;

        Log::info('[PDF] Totais calculados', [
            'descontos' => $descontos,
            'outras_despesas' => $outrasDespesas,
            'total' => $totalFinal
        ]);

        $recibo = [
            'numero_recibo'   => $primeiro->numero_recibo,
            'data_recibo'     => $primeiro->data_recibo,
            'cliente'         => $primeiro->cliente,
            'dados_bancarios' => $primeiro->dadosBancarios,
            'valor_servicos'  => $valorServicos,
            'descontos'       => $descontos,
            'outras_despesas' => $outrasDespesas,
            'total'           => $totalFinal,
            'servicos'        => $servicos,
            'data_pagamento'  => $primeiro->data_pagamento,
        ];

        Log::info('[PDF] Dados do recibo montados');

        // Teste de render da view SEM PDF
        view('pdf.recibo', compact('recibo'))->render();
        Log::info('[PDF] View renderizada com sucesso');

        //  Teste de escrita no storage
        file_put_contents(storage_path('logs/pdf_test.txt'), 'ok');
        Log::info('[PDF] Escrita no storage OK');

        $pdf = Pdf::loadView('pdf.recibo', compact('recibo'))
            ->setPaper('A4', 'portrait');

        Log::info('[PDF] PDF gerado, enviando stream');


        return $pdf->stream("recibo_{$numero}.pdf");


    } catch (\Throwable $e) {

        return response()->json([
            'erro' => true,
            'message' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine(),
        ], 500);
    }
}

public function cancelarRecibo(string $numero): JsonResponse
{
    try {
        DB::beginTransaction();

        $servicos = Servico::where('numero_recibo', $numero)->get();

        if ($servicos->isEmpty()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Recibo não encontrado.'
            ], 404);
        }

        // 🔒 Regra: não permite cancelar recibo pago
        if ($servicos->contains(fn ($s) => $s->a_pagar === 'pago')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Não é possível cancelar um recibo já pago.'
            ], 422);
        }

        // 🧨 EXCLUSÃO DEFINITIVA
        Servico::where('numero_recibo', $numero)->delete();

        DB::commit();

        return response()->json([
            'status' => 'success',
            'message' => "Recibo {$numero} cancelado e serviços removidos com sucesso."
        ], 200);

    } catch (\Throwable $e) {

        DB::rollBack();

        return response()->json([
            'status' => 'error',
            'message' => 'Erro ao cancelar recibo.',
            'error' => $e->getMessage()
        ], 500);
    }
}


/**
 * Remove um serviço de um recibo, retornando-o ao estado de pendente.
 *
 * Esta função desvincula um serviço de um recibo já gerado, limpando todos
 * os campos relacionados ao recibo e redefinindo seus valores financeiros
 * e de pagamento para o estado original.
 *
 * A operação é executada dentro de uma transação com bloqueio de linha
 * (lockForUpdate) para evitar concorrência e inconsistências de dados.
 *
 * Regras:
 * - O serviço deve existir.
 * - O serviço deve possuir um recibo associado.
 * - O serviço deve estar com status "concluido".
 *
 * @param int $servicoId ID do serviço a ser removido do recibo.
 * @return \Illuminate\Http\JsonResponse
 */


public function removerServicoDoRecibo(Request $request, int $servicoId)
{
    try {

        return DB::transaction(function () use ($servicoId) {

            $servico = Servico::lockForUpdate()->findOrFail($servicoId);

            if ($servico->numero_recibo === null) {
                abort(422, 'Este serviço não possui recibo para ser removido.');
            }

            if ($servico->status !== 'concluido') {
                abort(422, 'Apenas serviços concluídos podem ser removidos do recibo.');
            }

            $servico->update([
                'numero_recibo'       => null,
                'data_recibo'         => null,
                'data_pagamento'      => null,
                'dados_bancarios_id'  => null,
                'a_pagar'             => 'pendente',
                'descontos'           => 0,
                'outras_despesas'     => 0,
            ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Serviço removido do recibo com sucesso.',
                'servico' => $servico->id,
            ], 200);
        });

    } catch (QueryException $e) {

        return response()->json([
            'status' => 'error',
            'message' => 'Erro de banco de dados.',
            'error' => $e->getMessage()
        ], 500);

    } catch (\Throwable $e) {

        return response()->json([
            'status' => 'error',
            'message' => 'Erro inesperado ao remover serviço do recibo.',
            'error' => $e->getMessage()
        ], 500);
    }
}


}
