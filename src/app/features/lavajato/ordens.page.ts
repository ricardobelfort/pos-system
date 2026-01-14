import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ordens',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div class="max-w-2xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Ordens de Lavajato</h1>

        <div
          class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-6 text-center"
        >
          <p class="text-yellow-800 dark:text-yellow-200 font-semibold mb-2">Em desenvolvimento</p>
          <p class="text-yellow-700 dark:text-yellow-300 text-sm">
            TODO: Implementar página de ordens de lavajato
          </p>
          <p class="text-yellow-700 dark:text-yellow-300 text-xs mt-2">Backend esperado:</p>
          <ul class="text-yellow-700 dark:text-yellow-300 text-xs mt-1 text-left max-w-sm mx-auto">
            <li>
              - rpc_lavajato_criar_ordem(p_cliente_id, p_veiculo_id, p_agendado_para, p_observacoes,
              p_responsavel_id)
            </li>
            <li>
              - rpc_lavajato_adicionar_item(p_ordem_id, p_servico_id, p_quantidade,
              p_preco_unitario)
            </li>
            <li>- rpc_lavajato_finalizar(p_ordem_id)</li>
            <li>- Query ordens_lavajato com RLS</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdensPage {}
