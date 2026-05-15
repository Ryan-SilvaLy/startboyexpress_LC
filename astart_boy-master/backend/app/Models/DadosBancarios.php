<?php

namespace App\Models;
use App\Models\User;

use Illuminate\Database\Eloquent\Model;

class DadosBancarios extends Model
{
    protected $table = 'dados_bancarios';

    protected $fillable = [
        'user_id',
        'nome_conta',
        'pix',
        'agencia',
        'conta_corrente',
        'correntista'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}