<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cliente extends Model
{
    protected $table = 'clientes';

    protected $fillable = [
        'nome_cliente',
        'endereco',
        'bairro',
        'estado',
        'cidade',
        'cep',
        'inscricao_estadual',
        'cnpj',
        'cpf',
        'email',
        'telefone_principal',
        'observacoes',
    ];

    protected $casts = [
        'data_cadastro' => 'datetime',
    ];

    // Data de cadastro gerada automaticamente
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($cliente) {
            if (empty($cliente->data_cadastro)) {
                $cliente->data_cadastro = now();
            }
        });
    }

    // Um cliente pode ter muitas rotas 
    public function rotas()
    {
        return $this->hasMany(Rota::class);
    }

    // Mutators para limpar formatação de CPF, CNPJ e telefone.
    public function setCpfAttribute($value)
    {
        $this->attributes['cpf'] = $value ? preg_replace('/\D/', '', $value) : null;
    }

    public function setCnpjAttribute($value)
    {
        $this->attributes['cnpj'] = $value ? preg_replace('/\D/', '', $value) : null;
    }

    public function setTelefonePrincipalAttribute($value)
    {
        $this->attributes['telefone_principal'] = $value ? preg_replace('/\D/', '', $value) : null;
    }
    
    public function setCepAttribute($value)
    {
        $this->attributes['cep'] = $value ? preg_replace('/\D/', '', $value) : null;
    }

    public function setInscricaoEstadualAttribute($value)
    {
        $this->attributes['inscricao_estadual'] = $value ? preg_replace('/\D/', '', $value) : null;
    }

    public function setEstadoAttribute($value)
    {
        $this->attributes['estado'] = $value ? strtoupper($value) : null;
    }

}
