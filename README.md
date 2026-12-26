# Derrote um Deus

*[English below](#defeat-a-god)*

Um pilar sustenta o céu, um deus o guarda, e a sua família quer o lugar dele vago.

Jogo de ação em pixel art, visto de cima, de uma luta só. Para Windows, Android e Linux, com teclado e mouse, controle ou toque, em português, inglês e espanhol. Grátis.

![Menu do jogo](imagens/menu.png)

> **Aviso:** o jogo tem clarões, tela tremendo e efeitos que piscam. Se você é sensível à luz, escolha clarões reduzidos em *Configurações* antes de lutar. Eles diminuem, mas não somem todos.

## Baixar

| Aparelho | Baixar | Tamanho |
| --- | --- | --- |
| **Windows** 10 ou 11 | **[Launcher para Windows](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus-Launcher.zip)** | menos de 1 MB, e baixa o jogo (53 MB) |
| **Android** 8 ou mais novo | **[APK para Android](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus.apk)** | 53 MB, já com o jogo |
| **Linux** | **[Launcher para Linux](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus-Linux.tar.gz)** | menos de 1 MB, e baixa o jogo (53 MB) |

Não use o botão verde *Code*: ele baixa os arquivos do jogo sem o programa que abre.

## Windows

1. Baixe o launcher na tabela acima. Na pasta Downloads, clique em `Derrote-um-Deus-Launcher.zip` com o botão direito e escolha **Extrair Tudo**. Este passo é obrigatório.
2. Guarde a pasta que apareceu onde quiser e abra **Derrote um Deus** dentro dela.
3. Na primeira vez ele baixa o jogo, uns 53 MB. Espere aparecer *Jogo atualizado*.
4. Clique em **Jogar**.

![Launcher do jogo](imagens/launcher.png)

### O que tem no launcher

- **Jogar:** abre o jogo. Se houver versão nova, o launcher baixa antes, sozinho.
- **Vídeo:** quadros por segundo, tela cheia, ampliação da imagem e placa de vídeo.
- **Página do jogo:** abre esta página.
- **Comentários e bugs:** conta um problema ou uma ideia.

### Não abriu?

| O que aparece | O que fazer |
| --- | --- |
| "Extraia o ZIP inteiro antes de abrir" | O programa foi aberto de dentro do ZIP. Volte ao passo 1 e abra o da pasta extraída. |
| "O Windows protegeu o computador" | O programa é novo e não tem assinatura digital paga, então o Windows avisa. Confira se você baixou por esta página. Se confiar, clique em *Mais informações* e em *Executar assim mesmo*. |
| "Falta uma peça do Windows, o WebView2" | É da Microsoft e gratuita. Aceite abrir a página oficial, instale e abra o launcher de novo. |
| O launcher diz que está sem conexão | Ele tenta de novo sozinho e continua de onde parou. |
| O antivírus acusa alguma coisa | Não desligue o antivírus. Não abra o arquivo e avise em *Issues*. |

Para tirar o jogo, apague a pasta do launcher e a pasta `%LOCALAPPDATA%\Derrote um Deus`. Os seus heróis ficam nessa segunda pasta e saem junto.

**Já jogava pelo navegador, com o `Jogar.bat`?** Os heróis não passam sozinhos. No jogo antigo, em *Herdeiros*, use *Copiar código* em cada um. No jogo aberto pelo launcher, use *Importar código*.

## Android

1. No celular, toque em **[APK para Android](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus.apk)** e abra o arquivo baixado.
2. O Android pede para permitir a instalação por este navegador, porque o jogo não vem da Play Store. Confira se você baixou por esta página, permita e toque em **Instalar**.
3. Jogue com o celular deitado. Os botões aparecem na tela, e controle Bluetooth também funciona. O botão voltar pausa.

Esta é a primeira versão para Android: se algo der errado no seu aparelho, conte em *Issues*. O jogo abre sem internet. Versão nova baixa sozinha no Wi-Fi e entra quando você fecha e abre o jogo de novo. Se o Play Protect acusar alguma coisa, não instale e avise em *Issues*.

## Linux

Você precisa do Python 3, que já vem em quase toda distribuição, e do Chrome, Chromium, Brave ou Edge. No terminal, na pasta do arquivo baixado:

```
tar xzf Derrote-um-Deus-Linux.tar.gz
./derrote-um-deus
```

Deixe o terminal aberto enquanto joga; `Ctrl+C` fecha. Para pôr o jogo no menu de aplicativos, rode `./derrote-um-deus --atalho`. Ele se atualiza a cada abertura.

**Mac e iPhone:** ainda não há versão.

## O que tem

![Luta contra o deus](imagens/luta.png)

- **Um deus que aprende.** Ele guarda os seus hábitos, muda de resposta e segura a sua arma se você repetir demais. Quanto mais a luta demora, melhor ele fica.
- **Nove classes e uma família.** Escolha a sua classe, um pai e uma mãe. Você herda uma técnica de cada um; o golpe final é só da sua.
- **O mapa muda com a luta**, e se quebra do seu jeito.
- **Sozinho ou em grupo de 2 a 5**, na mesma tela ou pela internet, com a mesma dificuldade.
- **Duelo e treino.** Lute contra outras pessoas ou contra robôs de cinco níveis.
- **Números, títulos e placar** de cada luta.

| | |
| --- | --- |
| ![Escolha de classe](imagens/classes.png) | ![Treino](imagens/treino.png) |

## Controles

| Ação | Mouse e teclado | Controle (Xbox) |
| --- | --- | --- |
| Andar | Botão direito, ou WASD (em Configurações) | Alavanca esquerda |
| Atacar | Botão esquerdo | X |
| Quebra | F | A |
| Esquiva | Espaço | B |
| Guarda e aparo | Shift | LB |
| Técnicas | Q W E R | Y, RB, LT, RT |
| Golpe final | Shift + botão esquerdo | LB + X |
| Curar | Shift + F | LB + A |

Dá para trocar os botões em *Configurações*.

## Jogar com alguém pela internet

Todos com a mesma versão do jogo. *Partida aleatória*, no menu, procura sozinha quem também está procurando. Para jogar com quem você conhece: em *Em grupo*, *Pela rede*, ligue as salas; um abre a sala, os outros entram pela lista ou pelo código. Em grupo, cada um precisa de uma classe diferente. Algumas redes de empresa, escola e celular bloqueiam esse tipo de ligação.

## O que sai do seu computador

Sozinho, nada: heróis e configurações ficam no seu computador. O launcher baixa o jogo e as atualizações deste endereço no GitHub. O resto só acontece se você ligar.

- **Salas pela internet e partida aleatória:** os aparelhos se acham por pontos de encontro públicos e perguntam o próprio endereço a um servidor da Cloudflare e a um do Google. A luta vai direto de um jogador para o outro, então **quem entra na mesma sala consegue ver o seu endereço IP**.
- **Trapaça:** se alguém altera uma luta em grupo por fora, a gravação dela vai cifrada, sem nomes, para o juiz automático do jogo. Só o código de um aparelho banido fica guardado aqui, em `banidos.json`.
- **Placar:** só recebe um tempo quando você manda. Aí ficam públicos o nome do herói, a classe, o nível, o título e o tempo. Não use o seu nome de verdade no herói se não quiser que ele apareça.
- **Comentários e bugs:** só vai o que você escreve, com a versão do jogo e o idioma. Sai do seu aparelho já cifrado e fica guardado em `comentarios/`; só o autor do jogo consegue abrir.

## Achou um erro?

No jogo, em *Extras*, *Comentários e bugs*, conte o que você fazia. Se preferir em público, abra uma *Issue* e, se der, junte uma foto da tela. Se for sobre um banimento por engano, mande também o código do aparelho, que aparece em *Extras*, *Proteção*.

## Licença

© 2026 DiamondDust01. Todos os direitos reservados: você pode jogar e compartilhar este endereço, mas não copiar, converter para outra plataforma nem reaproveitar o jogo. O código vem cifrado de propósito. Detalhes na [licença](LICENCA.md). Feito com ajuda de IA.

---

# Defeat a God

A pillar holds up the sky, a god guards it, and your family wants his seat empty. A free top-down pixel art action game built around a single fight, for Windows, Android and Linux, with keyboard and mouse, gamepad or touch, in English, Portuguese and Spanish.

> **Warning:** this game has flashes, screen shake and flickering effects. If you are sensitive to light, choose reduced flashes in *Settings* before you fight. They get weaker, but not all of them go away.

**Download:** [Windows launcher](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus-Launcher.zip) (10 or 11) · [Android APK](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus.apk) (8 or newer) · [Linux launcher](https://github.com/DiamondDust01/derrube-um-deus/releases/latest/download/Derrote-um-Deus-Linux.tar.gz) (Python 3 and Chrome or Chromium)

**Windows**

1. In your Downloads folder, right-click `Derrote-um-Deus-Launcher.zip` and choose **Extract All**. This step is required.
2. Open **Derrote um Deus** inside the new folder.
3. The first time, it downloads the game (about 53 MB). Then click **Jogar / Play**.

**Android:** open the APK on your phone and allow the install; it is not on the Play Store. **Linux:** `tar xzf Derrote-um-Deus-Linux.tar.gz`, then `./derrote-um-deus`.

Don't use the green *Code* button: it downloads the game files without the program that opens them.

**It didn't open?** If it asks you to extract the ZIP, you opened it from inside the ZIP: go back to step 1. If Windows says it *protected your PC*, that is because the program is new and has no paid digital signature: check that you got it from this page and, if you trust it, choose *More info*, then *Run anyway*. If your antivirus reports anything, do not turn it off: leave the file closed and open an issue. There is no Mac or iPhone version yet.

**Play with others:** everyone needs the same version. Rooms connect players directly, so **people in your room can see your IP address**. The leaderboard only receives a time if you send it, and then your hero's name, class, level, title and time become public. *Random match* in the menu looks for anyone else who is searching. *Extras*, *Feedback and bugs* sends only what you type, the game version and the language, already encrypted: only the author can open it.

© 2026 DiamondDust01. All rights reserved. See the [license](LICENCA.md). Made with the help of AI.
