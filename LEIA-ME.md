# BRASA

*uma história sobre o que a gente esquece*

Um RPG 2D de história, em pixel-art, feito para rodar no navegador.
Você acorda no **Avesso**, o lugar para onde vai tudo que foi esquecido. No seu peito tem uma brasa,
a última coisa quente lá embaixo. Com a Tita, uma mariposa que jura que não come roupa, você atravessa
a Costuraria, a Estação Fantasma e o Beco da Chuva até a Torre do Relógio.

Nas lutas, você controla a brasa e desvia dos ataques. Cada inimigo pode ser **acalmado** (GESTO → CALMA)
ou **apagado** (GOLPE). Suas escolhas e as lembranças que você encontra decidem um dos **3 finais**.

## Baixar / instalar

- **Windows / Linux / Android:** baixe o `.exe`, o `.AppImage` ou o `.apk` em https://github.com/TheNextCoder007/brasa/releases/latest. (O Windows pode avisar "aplicativo não reconhecido" porque o exe não é assinado: clique em *Mais informações → Executar assim mesmo*.)
- **Celular pelo navegador:** abra https://brasa-jogo.vercel.app e use **Adicionar à tela inicial**.
- **Atualizações:** as versões instaladas (exe a partir da 1.2.0, AppImage e APK) conferem sozinhas, ao abrir, se saiu versão nova: aparece um aviso no título e a opção **BAIXAR** no menu. Os saves continuam.
- **Lançar uma versão nova (tudo automático no GitHub):**
  1. `node scripts/bump.js 1.4.0` (muda a versão no jogo, no exe, no APK e no cache)
  2. `git commit -am "v1.4.0"`, `git tag v1.4.0`, `git push`, `git push origin v1.4.0`
  3. O GitHub Actions (aba **Actions**, workflow "Lançar versão") gera o exe, o AppImage e o APK, cria a release e atualiza o `version.json`. É isso que avisa quem já tem o jogo instalado. Leva uns 10 minutos.
- **Chave do APK:** fica em `keys/` (fora do git). **Não perca**: sem ela, a próxima versão do APK não instala por cima da anterior. O GitHub usa uma cópia guardada nos *secrets* do repositório (`BRASA_KEYSTORE_B64`, `BRASA_KEYSTORE_PASSWORD`, `BRASA_KEY_ALIAS`). Sem esses secrets, o GitHub gera um APK de teste (debug).
- **Gerar o exe localmente:** `cd desktop`, `npm install`, `npm run dist` → sai em `desktop/dist/`.

## Conquistas

São 18 (algumas secretas). Ficam salvas no aparelho e vão junto com o save da nuvem. Veja em **CONQUISTAS** no menu.

## Como jogar

| Tecla | Ação |
|---|---|
| Setas / WASD | mover |
| Z / Enter | confirmar / falar |
| X / Shift | voltar • segurar: correr no mapa e **encolher a brasa** nas lutas |
| C / Esc | menu |
| F4 | tela cheia |

No celular aparecem botões na tela.

**Para abrir no PC:** dê dois cliques no `index.html`. Para jogar pela internet: **https://brasa-jogo.vercel.app** (cópia reserva: https://thenextcoder007.github.io/brasa/).

## Ligar o save na nuvem (grátis, uns 5 minutos)

Sem essa etapa o jogo funciona normalmente e salva só no navegador. Com ela, você cria uma conta
dentro do jogo e continua de qualquer computador ou celular.

1. Crie uma conta em **https://supabase.com** (pode entrar com o GitHub) e clique em **New project**.
   Escolha um nome, uma senha de banco qualquer e a região *South America (São Paulo)*.
2. No projeto, abra **SQL Editor → New query**, cole todo o conteúdo de `supabase.sql` e clique em **Run**.
3. Vá em **Authentication → Sign In / Providers → Email** e **desligue “Confirm email”**.
   *(Pode deixar ligado se preferir; aí cada jogador precisa clicar no link que chega no e-mail antes de entrar.)*
4. Vá em **Project Settings → API** (ou *Data API*) e copie a **Project URL** e a chave **anon / public**.
5. Cole as duas em `js/config.js`:
   ```js
   window.BRASA_CONFIG = {
     SUPABASE_URL: 'https://xxxxxxxx.supabase.co',
     SUPABASE_ANON_KEY: 'eyJhbGciOi...'
   };
   ```
6. Envie a alteração para o GitHub (veja abaixo). No jogo, vá em **NUVEM → CRIAR CONTA**.

> A chave *anon* foi feita para ficar pública. Quem protege os saves são as regras do `supabase.sql`:
> cada conta só lê e altera o próprio save. **Nunca** coloque a chave `service_role` no jogo.

O plano grátis do Supabase dá conta de milhares de jogadores. Projetos grátis sem nenhum acesso
por uma semana são pausados, e é só entrar no painel e clicar em *Restore*.

## Publicar / atualizar (Vercel + GitHub Pages, grátis)

A nuvem deste jogo já está ligada (projeto "Brasa" no Supabase). Depois de mudar algo (por exemplo o `config.js`), rode nesta pasta:

```
git add -A
git commit -m "Liga a nuvem"
git push
```

Em 1 ou 2 minutos a Vercel e o GitHub Pages se atualizam sozinhos.

## Como o projeto é organizado

```
index.html        página do jogo
style.css         visual da página e do painel de conta
supabase.sql      banco de dados da nuvem
js/config.js      chaves do Supabase
js/core.js        canvas, controles, texto, pintor de pixel-art
js/audio.js       sintetizador chiptune e todas as músicas
js/cloud.js       login, nuvem e save
js/gfx.js         todos os personagens, chefes e cenários (pixel-art em código)
js/data.js        itens, lembranças, inimigos, chefes e falas
js/areas.js       mapas, NPCs e roteiro de cada área
js/battle.js      sistema de batalha e todos os ataques
js/world.js       exploração, diálogo, menus e lareiras (save)
js/scenes.js      título, nome, opções, cenas, game over e créditos
js/main.js        loop principal
```

Não tem nenhum arquivo de imagem nem de som: tudo é desenhado e tocado pelo código.
