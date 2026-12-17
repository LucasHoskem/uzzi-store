# Project memory

## Product intent & audience

- Loja ecommerce de acessórios (joias) da marca **UZZI**; vitrine com catálogo, busca, filtros, favoritos, sacola lateral e autenticação (e-mail+senha e Google via Supabase).
- Público: consumidoras finais; experiência de boutique elegante.
- Páginas legais públicas: **/politica-de-privacidade** e **/termos-de-uso**, sem login, baseadas em LGPD/CDC e práticas reais da loja.
- **Painel administrativo em /admin**: login e-mail/senha restrito ao e-mail administrativo; no primeiro acesso cria a conta admin e exige novo login (senha nunca gravada em código/memória). Seções: produtos, **estoque**, cupons, compras e clientes.
- **Catálogo real via painel**: a loja agora lê produtos diretamente do Supabase; adicionar/editar/ocultar/remover no /admin reflete na loja imediatamente.
- **Controle de estoque ativo na loja**: rótulos "X disponíveis" (verde), "Últimas X un." (amarelo, ≤3), "Esgotada" com botão bloqueado; reposição na aba Estoque aparece na hora.
- **Checkout com pedidos reais (sem pagamento)**: cliente logada finaliza pedido; função de banco registra a compra e faz baixa automática do estoque, validando preços, quantidades e estoque por dentro (bloqueia quantidades maiores que o disponível). Pedido fica "Aguardando pagamento"; combinado com a cliente via WhatsApp.

## Brand personality & voice

- Romântico e sofisticado; tom de boutique elegante e acolhedora.
- Nome da marca: **UZZI**.

## Visual design & UX direction

- Paleta: creme (fundo), vinho (destaque), dourado suave (acentos).
- Componentes: busca, filtros, favoritos, sacola drawer com quantidade, destaque de frete grátis, newsletter, botão flutuante de WhatsApp (duplicado no rodapé), tela de autenticação com abas entrar/criar conta/Google; header reflete sessão.
- Painel admin com abas/navegação por seções; etiquetas coloridas para níveis de estoque.
- Imagens reais de joias externas; stack Vite + React, JSX, Tailwind, lucide-react; Supabase para auth/banco.

## Decisions, constraints & rationale

- Identidade visual criada do zero a partir da logo.
- Pagamento não processa dinheiro; pedido registrado como "Aguardando pagamento" para acerto via WhatsApp. Pedidos reais fluem para a aba Compras do painel.
- Baixa de estoque automática na finalização do pedido, com validação server-side (segurança de banco aprovada; aviso esperado porque a função de pedidos é acessível a clientes logadas e valida tudo internamente).
- Supabase: catálogo, favoritos e sacola por cliente, protegidos por RLS; permissões do anônimo restritas em todas as tabelas (incluindo cupons, clientes, compras, admins) e campos de estoque.
- Acesso ao /admin bloqueado no banco (não só na tela).
- Credenciais apenas em variáveis de ambiente públicas em runtime (nunca na memória); sessão persistente com logout pelo header.
- Textos legais como base preliminar com sinalização visual do que confirmar; recomendação de revisão jurídica.
- Google OAuth configurável no Bolt (Authentication → Continue with Google), callback no Google Cloud Console; teste apenas no site publicado.
- Convenções de `.bolt/prompt` seguidas (alias `@/`, sem pacotes extras); build e tipagem validados a cada mudança.

## Open questions & assumptions

- **Cupom ainda não aplicado no checkout da loja** — campo de cupom na sacola é o próximo passo natural (cupons existem no painel).
- Dados legais a confirmar: CNPJ/CPF, endereço, encarregado LGPD, foro, regras comerciais (trocas, entrega, pagamento, prazos); conteúdo jurídico não revisado por advogado/assessoria.
- Integração real de pagamento e frete não definida.
- Google OAuth depende de cadastro do usuário no Bolt/Google Cloud.
- Produtos iniciais eram demo; aguarda catálogo real definitivo.
- Paleta creme/vinho/dourado assumida a partir da logo (sem confirmação explícita).
- Mensagem inicial do WhatsApp e horários de atendimento não confirmados.
- Fluxos de estoque remanescentes: alertas de reposição, controle por tamanho/variação (baixa automática já resolvida).
- Senha do painel foi exposta no chat anteriormente; usuário deve trocá-la ("Esqueci minha senha" ou redefinição orientada).