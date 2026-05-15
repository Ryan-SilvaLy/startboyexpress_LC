<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('funcionarios', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                  ->nullable()
                  ->constrained('users')
                  ->onDelete('set null');

            $table->string('nome_completo');
            $table->date('data_admissao')->nullable();
            $table->date('data_desligamento')->nullable();
            $table->string('cargo')->nullable();
            $table->string('codigo_funcionario')->nullable()->unique();
            $table->text('endereco_completo')->nullable();
            $table->string('rg')->nullable();
            $table->string('cpf')->nullable()->unique();
            $table->date('data_nascimento')->nullable();
            $table->string('estado_civil')->nullable();
            $table->string('sexo')->nullable();
            $table->string('nome_mae')->nullable();
            $table->string('nome_pai')->nullable();
            $table->string('tipo_carteira_motorista')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('funcionarios');
    }
};
