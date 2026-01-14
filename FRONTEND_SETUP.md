# POS System - Frontend Angular (ZardUI + Supabase)

## 📋 Resumo da Implementação

Implementação completa de um frontend Angular 20+ para gerenciamento de Bar e Lavajato, com:

✅ **Autenticação Supabase** (JWT)
✅ **State Management com Signals**
✅ **Guards de Autenticação e Contexto**
✅ **Data Access Layer (APIs)**
✅ **UI Global (Spinner, Toast)**
✅ **Componentes Principais:**

- Login
- Seleção de Unidade
- Lista e Detalhe de Comandas
- Adicionar Itens (com typeahead)
- Registrar Pagamentos (com PIX)
- Caixa (filtro por método)
- Lavajato (placeholder)
- Settings (Perfil, Logout)

---

## 🚀 Setup & Instalação

### 1. Variáveis de Ambiente

Edite `src/app/core/supabase/supabase.client.ts` e insira suas credenciais:

```typescript
const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY';
```

**Obtenha em**: Supabase Dashboard → Settings → API

### 2. Dependências

Certifique-se de ter instalado:

```bash
npm install @supabase/supabase-js
npm install @angular/router @angular/animations
```

### 3. Iniciar o App

```bash
npm start
```

Acesse: `http://localhost:4200`

---

## 📁 Estrutura de Pastas

```
src/app/
├── core/
│   ├── supabase/
│   │   ├── supabase.client.ts      # Cliente Supabase
│   │   ├── auth.service.ts         # Serviço de Auth
│   │   └── session.store.ts        # Store de Sessão (signals)
│   ├── guards/
│   │   ├── auth.guard.ts           # Guard: exige login
│   │   └── context.guard.ts        # Guard: exige unidade
│   ├── http/
│   │   └── error-mapper.ts         # Mapeamento de erros
│   └── ui/
│       ├── app-shell.component.ts  # Layout principal
│       ├── spinner-overlay.component.ts
│       ├── toast.component.ts
│       └── global-ui.store.ts      # Store de UI global
├── features/
│   ├── data-access/
│   │   ├── models.ts               # Tipos/Interfaces
│   │   ├── produto.api.ts
│   │   ├── comanda.api.ts
│   │   └── pagamento.api.ts
│   ├── auth/
│   │   └── login.page.ts
│   ├── unit/
│   │   └── select-unit.page.ts
│   ├── comandas/
│   │   ├── comanda-list.page.ts
│   │   ├── comanda-detail.page.ts
│   │   ├── add-item.component.ts
│   │   └── pay.page.ts
│   ├── caixa/
│   │   └── caixa.page.ts
│   ├── lavajato/
│   │   ├── ordens.page.ts
│   │   └── servicos.page.ts
│   └── settings/
│       ├── profile.page.ts
│       ├── unit.page.ts
│       └── logout.page.ts
├── app.routes.ts                   # Rotas
├── app.component.ts
└── main.ts
```

---

## 🔐 Fluxo de Autenticação

### 1. Login (`/login`)

```
Usuario digita email/senha → AuthService.signInWithPassword()
→ Supabase retorna { user, session }
→ SessionStore atualiza user$ e accessToken$
→ Navegação para /select-unit
```

### 2. Selecionar Unidade (`/select-unit`)

```
SessionStore.loadContexto() → chamada rpc_contexto()
→ Se unidade_atual_id for null, listar unidades
→ Usuario seleciona → SessionStore.setUnidade()
→ Navegação para /comandas
```

### 3. Comandas (`/comandas`)

```
ContextGuard valida: inquilino_id + unidade_atual_id
→ Se OK, renderiza lista de comandas
→ Clique abre detalhe com itens + pagamentos
```

---

## 📡 Integração com RPCs do Backend

### Chamadas Supabase Implementadas

| RPC                                  | Arquivo          | Onde Usado      |
| ------------------------------------ | ---------------- | --------------- |
| `rpc_contexto()`                     | session.store.ts | Login + refresh |
| `rpc_set_unidade_atual()`            | session.store.ts | Select Unit     |
| `rpc_comanda_criar()`                | comanda.api.ts   | Nova comanda    |
| `rpc_comanda_adicionar_item_venda()` | comanda.api.ts   | Add Item        |
| `rpc_comanda_fechar()`               | comanda.api.ts   | Fechar comanda  |
| `rpc_comanda_reabrir()`              | comanda.api.ts   | Reabrir comanda |
| `rpc_comanda_saldo()`                | comanda.api.ts   | Calcular saldo  |
| `rpc_registrar_pagamento()`          | pagamento.api.ts | Registrar pagto |

### Queries com RLS

| Tabela          | Operação               | Onde Usado             |
| --------------- | ---------------------- | ---------------------- |
| `produtos`      | SELECT (ilike by nome) | add-item.component     |
| `comandas`      | SELECT                 | comanda-list           |
| `itens_comanda` | SELECT                 | comanda-detail         |
| `pagamentos`    | SELECT                 | comanda-detail + caixa |
| `unidades`      | SELECT                 | select-unit            |

---

## 🎨 Features Implementadas

### ✅ Login

- Form com validação
- Indicador de carregamento
- Tratamento de erros

### ✅ Seleção de Unidade

- Lista de unidades ativas
- Validação de acesso (usuarios_unidades)
- Redirect para /comandas

### ✅ Comandas

- **List**: filtro por status (aberta/fechada)
- **Detail**:
  - Itens com preço unitário
  - Saldo calculado
  - Pagamentos registrados
  - Ações: Fechar / Reabrir / Pagar
- **Add Item**:
  - Typeahead com 3+ chars
  - Seleção de produto
  - Quantidade + preço ajustável
  - Validação de estoque
- **Pay**:
  - Métodos: dinheiro, cartão, PIX, outro
  - Taxa de cartão (%)
  - Cálculo de valor líquido
  - Idempotency key auto-gerada

### ✅ Caixa

- Filtro por método de pagamento (com PIX ✓)
- Resumo total/táxas/líquido
- Listagem com detalhes

### ✅ Lavajato / Settings

- Placeholder com instruções de implementação

---

## 🔧 TODO / Pendências

### Backend Esperado

1. **Endpoint para listar unidades**

   - Já usado em `select-unit.page.ts` (query direto na tabela)
   - ✅ Implementado com RLS

2. **Endpoint para listar pagamentos da unidade**

   - `caixa.page.ts` atualmente faz múltiplas buscas por método
   - 🔲 TODO: criar RPC ou query para listar todos

3. **Ordens Lavajato**

   - `ordens.page.ts` é placeholder
   - 🔲 TODO: Implementar após backend ter:
     - `rpc_lavajato_criar_ordem()`
     - `rpc_lavajato_adicionar_item()`
     - `rpc_lavajato_finalizar()`
     - Queries: `ordens_lavajato`, `itens_ordem_lavajato`, `servicos_lavajato`

4. **Serviços Lavajato**
   - `servicos.page.ts` é placeholder
   - 🔲 TODO: Implementar após backend ter:
     - `rpc_servico_lavajato_salvar()`
     - `rpc_servico_lavajato_excluir()`

### Frontend Melhorias

- [ ] Modal para criar comanda (em vez de prompt)
- [ ] Paginação em listas
- [ ] Busca avançada por data/cliente
- [ ] Relatórios (gráficos)
- [ ] Sincronização offline (Service Worker)
- [ ] Testes unitários + E2E

---

## 🎯 Regras Angular Aplicadas

✅ **Standalone Components** (sem module)
✅ **ChangeDetectionStrategy.OnPush**
✅ **Signals + Computed** (sem subscribe)
✅ **Control Flow** @if, @for, @switch (não *ngIf/*ngFor)
✅ **Reactive Forms** (não ngModel)
✅ **Class bindings** (não ngClass)
✅ **host: {}** (não @HostListener)
✅ **inject()** (não constructor)
✅ **Acessibilidade**: focus, aria, tabindex

---

## 🔐 Segurança

- ✅ **RLS Policies**: Todas as queries filtram por `inquilino_id` + `unidade_id`
- ✅ **SECURITY DEFINER**: RPCs são executadas como função
- ✅ **Idempotência**: `idempotency_key` gerada no frontend para pagamentos
- ✅ **JWT**: Access token armazenado e renovado automaticamente
- ✅ **Guards**: AuthGuard + ContextGuard em rotas protegidas

---

## 🧪 Testes Recomendados

### Manual

1. Login com usuário existente
2. Selecionar unidade
3. Criar comanda com código (ex: "MESA-01")
4. Adicionar item (produto): digitar 3+ letras, selecionar
5. Fechar comanda
6. Registrar pagamento (PIX, dinheiro, cartão)
7. Reabrir comanda (se saldo > 0)
8. Filtrar caixa por método (PIX)

### Automatizado

```bash
npm test                    # Jasmine
npm run e2e                 # Cypress/Playwright
npm run lint                # ESLint
npm run build --prod        # Build otimizado
```

---

## 📞 Troubleshooting

### "Erro 401 NAO_AUTENTICADO"

- Token expirou → refaça login
- SessionStore.accessToken$ está null?
  - Verificar supabase.client.ts (URL/KEY corretas)

### "Erro 403 SEM_PERMISSAO"

- Usuário não tem papel/permissão
- Verificar fn_tem_permissao no backend

### "Nenhuma unidade encontrada"

- Usuário não está vinculado a nenhuma unidade (usuarios_unidades)
- Verificar RLS policy em unidades table

### "Estoque insuficiente"

- Produto não tem quantidade para quantidade solicitada
- Verificar estoque_minimo no backend

---

## 📚 Recursos

- [Angular Docs](https://angular.io)
- [Supabase Docs](https://supabase.com/docs)
- [Signals Guide](https://angular.io/guide/signals)
- [Control Flow](https://angular.io/guide/control_flow)
- [Reactive Forms](https://angular.io/guide/reactive-forms)

---

## 📝 Notas de Desenvolvimento

1. **Componentes Standalone**: Todos os components têm `standalone: true` (implícito, sem explicit decorator)
2. **State Management**: Signals são centralizados em `.store.ts` files
3. **Error Handling**: `error-mapper.ts` converte erros Supabase em mensagens amigáveis
4. **Loading Global**: `GlobalUiStore.loadingCount$` controla spinner overlay
5. **Toast Notifications**: Automático via `GlobalUiStore.showToast()`

---

Desenvolvido com ❤️ em Angular 20+ | Supabase | ZardUI + Tailwind v4
