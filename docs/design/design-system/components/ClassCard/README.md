# ClassCard

Card de aula na agenda do aluno. Lê da esquerda para a direita: **quando**, **o quê e quem vai**, **o que dá para fazer agora**.

- Coluna da direita tem sempre um ícone com rótulo curto, ou o botão CHECK-IN quando a aula está aberta. Nunca só cor.
- Estados: **aberta** (botão CHECK-IN), **check-in feito** (`--booked`: borda e fundo da cor da marca, check), **treinou** (`--trained`: chama laranja `streak`), **encerrada** (`--past`), **lotada** (`--full`: ampulheta e "Lotada · fila 3"), **na fila** (`--queued`: "4º na fila"), **abre depois** (`--soon`: relógio e "Abre 17:00").
- Linha do meio: `AvatarStack` com quem vai, ou só o número, ou nada, conforme a regra "Quem vai na aula" da academia.
- Barra de vagas fina, sem número dentro. O número de vagas aparece no detalhe da aula.
- O card inteiro abre o detalhe. O botão CHECK-IN no card é um atalho, não a única porta.
