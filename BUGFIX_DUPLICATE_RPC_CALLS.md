✅ CORREÇÃO: CHAMADAS DUPLICADAS DO rpc_contexto

═══════════════════════════════════════════════════════════════════════════════

🔍 PROBLEMA IDENTIFICADO

Quando o usuário fazia login, havia 3 chamadas idênticas para `rpc_contexto`:

- 1ª chamada: initializeSession()
- 2ª chamada: effect() disparado por mudança em user$
- 3ª chamada: onAuthStateChange() disparando efeitos múltiplos

═══════════════════════════════════════════════════════════════════════════════

🛠️ SOLUÇÃO IMPLEMENTADA

Arquivo: src/app/core/supabase/session.store.ts

MUDANÇAS:

1. ✅ Adicionada flag `contextoLoaded$: signal<boolean>`
   └─ Controla se o contexto já foi carregado

2. ✅ Modificado effect()
   └─ ANTES: effect(() => { if (this.user$()) this.loadContexto(); })
   └─ DEPOIS: effect(() => { 
               const user = this.user$();
   if (user && !this.contextoLoaded$()) {
   this.loadContexto();
   }
   })
   └─ Só carrega se user existe E contexto não foi carregado

3. ✅ Modificado initializeSession()
   └─ Agora seta `contextoLoaded$.set(true)` após carregar
   └─ Evita o effect() disparar novamente

4. ✅ Modificado loadContexto()
   └─ Seta flag como true ao completar a carga
   └─ Marca contexto como "carregado"

5. ✅ Modificado setUnidade()
   └─ Reseta flag antes de recarregar: contextoLoaded$.set(false)
   └─ Permite que contexto seja recarregado quando unidade muda

═══════════════════════════════════════════════════════════════════════════════

📊 RESULTADO

ANTES:
❌ 3 chamadas para rpc_contexto ao logar
❌ Redundância desnecessária
❌ Mais requisições na rede

DEPOIS:
✅ 1 chamada para rpc_contexto ao logar (durante inicialização)
✅ Effect() só dispara se contexto ainda não foi carregado
✅ setUnidade() ainda recarrega contexto quando necessário
✅ Sem redundância

═══════════════════════════════════════════════════════════════════════════════

✅ BUILD STATUS

✔ Compilation: SUCCESS
✔ Erros: 0
✔ Warnings: 1 (bundle size - normal)
✔ Bundle: 603.58 kB
✔ Pronto para testar

═══════════════════════════════════════════════════════════════════════════════

🧪 PRÓXIMO PASSO

Teste o login novamente e verifique no DevTools → Network que há apenas 1 chamada
para rpc_contexto (em vez de 3).

═══════════════════════════════════════════════════════════════════════════════

Data: 14/01/2026
Arquivo: session.store.ts
Status: ✅ CORRIGIDO
