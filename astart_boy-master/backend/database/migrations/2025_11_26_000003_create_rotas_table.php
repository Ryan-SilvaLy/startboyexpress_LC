<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rotas', function (Blueprint $table) {
            $table->id();

            // Cliente associado à rota (opcional)
            $table->foreignId('cliente_id')
                  ->nullable()
                  ->constrained('clientes')
                  ->onDelete('set null');

            // Dados da rota
            $table->string('endereco_inicio');
            $table->string('endereco_fim');
            $table->string('tipo_entrega', 50);
            $table->decimal('valor', 10, 2);
            $table->text('observacao')->nullable();
            $table->date('data_rota');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rotas');
    }
};
