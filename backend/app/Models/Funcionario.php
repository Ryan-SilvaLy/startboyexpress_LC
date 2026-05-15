<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Funcionario extends Model
{
    protected $table = 'funcionarios';

    protected $fillable = [
        'user_id',
        'nome_completo',
        'data_admissao',
        'data_desligamento',
        'cargo',
        'codigo_funcionario',
        'endereco_completo',
        'rg',
        'cpf',
        'data_nascimento',
        'estado_civil',
        'sexo',
        'nome_mae',
        'nome_pai',
        'tipo_carteira_motorista',
    ];

    protected $casts = [
        'data_admissao'      => 'date',
        'data_desligamento'  => 'date',
        'data_nascimento'    => 'date',
    ];

    public function rotas()
    {
        return $this->hasMany(Rota::class);
    }

    // Mutators para limpar formatação de CPF e RG.
    public function setCpfAttribute($value)
    {
        $this->attributes['cpf'] = $value ? preg_replace('/\D/', '', $value) : null;
    }

    public function setRgAttribute($value)
    {
        $this->attributes['rg'] = $value ? preg_replace('/\D/', '', $value) : null;
    }
}

