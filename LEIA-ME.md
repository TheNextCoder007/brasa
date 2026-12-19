# BRASA

*uma história sobre o que a gente esquece*

Um RPG 2D de história, em pixel-art, feito para rodar no navegador.
Você acorda no **Avesso**, o lugar para onde vai tudo que foi esquecido. No seu peito tem uma brasa,
a última coisa quente lá embaixo. Com a Tita, uma mariposa que jura que não come roupa, você atravessa
a Costuraria, a Estação Fantasma e o Beco da Chuva até a Torre do Relógio.

Nas lutas, você controla a brasa e desvia dos ataques. Cada inimigo pode ser **acalmado** (GESTO → CALMA)
ou **apagado** (GOLPE). Suas escolhas e as lembranças que você encontra decidem um dos **3 finais**.

## Baixar / instalar

- **PC (Windows):** baixe o `BRASA-1.2.0.exe` em https://github.com/TheNextCoder007/brasa/releases/latest. Não precisa instalar, é só abrir. (O Windows pode avisar "aplicativo não reconhecido" porque o exe não é assinado: clique em *Mais informações → Executar assim mesmo*.) F11 = tela cheia.
- **Celular (Android/iPhone):** abra https://brasa-jogo.vercel.app no navegador e use **Instalar app** / **Adicionar à tela inicial**. Vira um app com ícone, em tela cheia, e funciona até offline (a nuvem precisa de internet).
- **Atualizações:** a versão de PC (a partir da 1.2.0) confere sozinha, ao abrir, se saiu versão nova. Se tiver, aparece um aviso no título e a opção **BAIXAR** no menu. Os saves continuam, porque ficam guardados no PC e na nuvem, não dentro do exe.
- **Lançar uma versão nova:** mude a versão em `js/scenes.js` (GAME_VERSION) e em `desktop/package.json` (têm que ser iguais), rode `npm run dist` em `desktop/` (isso também atualiza o `version.json`), faça commit + push e crie a release `vX.Y.Z` no GitHub com o exe. É o `version.json` do site que avisa os jogadores.
- **Gerar o exe de novo:** `cd desktop`, `npm install`, `npm run dist` → sai em `desktop/dist/`.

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
