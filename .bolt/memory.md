# Project memory

## Product intent & audience

- Loja ecommerce de acessórios (joias) da marca **UZZI**, construída a partir da logo fornecida pelo usuário.
- Vitrine com catálogo de produtos, busca, filtros por categoria, favoritos e sacola de compras lateral.
- Público: consumidoras finais de joias/acessórios; experiência de boutique.

## Brand personality & voice

- Romântico e sofisticado; tom de boutique elegante e acolhedora.
- Nome da marca: **UZZI** (corrigido de "Unzi" após confirmação do usuário).

## Visual design & UX direction

- Paleta: creme (fundo), vinho (destaque) e dourado suave (acentos).
- Layout de navegação estilo boutique, com foco visual nas peças.
- Componentes implementados: busca, filtros por categoria, favoritos, sacola lateral (drawer) com controle de quantidade, destaque de frete grátis, newsletter e botão flutuante de WhatsApp.
- Botão de WhatsApp: flutuante no canto da tela, responsivo (adaptações para mobile e desktop), abre conversa com mensagem inicial pronta; acesso duplicado no rodapé. Posicionamento validado para não sobrepor avisos nem a sacola.
- Imagens reais de joias buscadas externamente para os produtos.
- Stack: Vite + React, JSX, Tailwind, lucide-react (conforme `.bolt/prompt`).

## Decisions, constraints & rationale

- Identidade visual criada do zero a partir da logo (não havia base de design existente).
- Checkout demonstrativo: aviso de "disponível em breve", sem pagamento real integrado.
- Atendimento via WhatsApp como canal de contato/compras: número fornecido pelo usuário é usado apenas como configuração de runtime; nenhum dado sensível (número, tokens) armazenado na memória.
- Convenções globais de `.bolt/prompt` seguidas (alias `@/`, sem pacotes extras de UI/ícones).
- Nome da marca normalizado para UZZI em toda a UI (header, footer, acessibilidade, título da página); limpeza de ícones não utilizados feita após checagem de qualidade.

## Open questions & assumptions

- Integração real de checkout/pagamento e frete ainda não definida.
- Catálogo atual usa produtos/imagens de demonstração; aguarda lista real de produtos da loja.
- Paleta creme/vinho/dourado assumida a partir da logo (sem confirmação explícita do usuário).
- Texto da mensagem inicial do WhatsApp e horários de atendimento ainda não confirmados pelo usuário.