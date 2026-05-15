<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rota extends Model
{
    protected $table = 'rotas';

    protected $fillable = [
        'cliente_id', 
        'endereco_inicio',
        'endereco_fim',
        'tipo_entrega',
        'valor',
        'observacao',
        'data_rota',
    ];

    protected $casts = [
        'data_rota' => 'datetime:Y-m-d',
        'created_at' => 'datetime:Y-m-d H:i:s',
        'updated_at' => 'datetime:Y-m-d H:i:s',
    ];

    public function cliente()
    {
        return $this->belongsTo(Cliente::class);
    }

    /**
     * UMA rota → UM serviço
     */public function servicos()
{
    return $this->hasMany(Servico::class); // plural, array
}


}
