<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Rota;
use App\Models\Cliente;
use App\Models\Funcionario;
use App\Models\DadosBancarios;

class Servico extends Model
{
    protected $table = 'servicos';

    protected $fillable = [
        'rota_id',    
        'cliente_id',      
        'funcionario_id',  
        'solicitante_nome',
        'observacao',
        'status',

        'numero_recibo',
        'a_pagar',
        'data_recibo',
        'data_pagamento',
        'descontos',
        'outras_despesas',
        'dados_bancarios_id',
    ];

    protected $casts = [
        'data_recibo' => 'datetime:Y-m-d H:i:s',
        'data_pagamento' => 'datetime:Y-m-d',
        'created_at' => 'datetime:Y-m-d H:i:s',
        'updated_at' => 'datetime:Y-m-d H:i:s',
    ];

    /**
     * 🔥 REGRA DE NEGÓCIO:
     * Se um serviço for deletado, a rota vinculada também deve ser removida.
     */
    protected static function booted()
    {
        static::deleting(function (Servico $servico) {
            if ($servico->rota) {
                $servico->rota->delete();
            }
        });
    }

    // ================= RELACIONAMENTOS =================

    public function rota()
    {
        return $this->belongsTo(Rota::class);
    }

    public function cliente()
    {
        return $this->belongsTo(Cliente::class);
    }

    public function funcionario()
    {
        return $this->belongsTo(Funcionario::class);
    }

    public function dadosBancarios()
    {
        return $this->belongsTo(DadosBancarios::class);
    }
}
