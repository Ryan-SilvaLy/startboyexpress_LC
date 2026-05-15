<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->string('nome_cliente');
            $table->string('endereco');
            $table->string('bairro')->nullable();
            $table->string('estado', 2);
            $table->string('cidade');
            $table->string('cep');
            $table->string('inscricao_estadual')->nullable();
            $table->string('cnpj')->nullable()->unique();
            $table->string('cpf')->nullable()->unique();
            $table->string('email')->nullable()->unique();
            $table->string('telefone_principal')->nullable();
            $table->text('observacoes')->nullable();
            $table->timestamp('data_cadastro')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clientes');
    }
};
