# Project memory

## Product intent & audience

- Loja ecommerce de acessórios (joias) da marca **UZZI**; vitrine com catálogo, busca, filtros, favoritos, sacola lateral e autenticação (e-mail+senha e Google via Supabase).
- Público: consumidoras finais; experiência de boutique elegante.
- Páginas legais públicas: **/politica-de-privacidade** e **/termos-de-uso**, sem login, baseadas em LGPD/CDC e práticas reais da loja (Google Auth, Supabase, WhatsApp, favoritos, sacola).
- **Painel administrativo em /admin**: login e-mail/senha restrito ao e-mail administrativo; no primeiro acesso cria a conta admin e exige novo login (senha nunca gravada em código/memória). Seções: produtos (adicionar, editar, ocultar, remover), **estoque**, cupons (porcentagem ou valor fixo, compra mínima, validade, limite de usos, ativar/desativar), compras (pedidos com itens, total, cliente, status) e clientes (cadastro e último acesso).
- **Controle de estoque**: quantidade por produto no formulário e na lista de produtos; aba dedicada "Estoque" com ajuste rápido (−/+, digitar e salvar), etiquetas de destaque (amarelo = estoque baixo ≤3, vermelho = esgotado) e contador de peças críticas.

## Brand personality & voice

- Romântico e sofisticado; tom de boutique elegante e acolhedora.
- Nome da marca: **UZZI**.

## Visual design & UX direction

- Paleta: creme (fundo), vinho (destaque), dourado suave (acentos).
- Componentes: busca, filtros, favoritos, sacola drawer com quantidade, destaque de frete grátis, newsletter, botão flutuante de WhatsApp (sem sobrepor avisos/sacola; duplicado no rodapé), tela de autenticação com abas entrar/criar conta/Google e mostrar/ocultar senha; header reflete sessão.
- Painel admin com abas/navegação por seções; etiquetas de status coloridas (amarelo/vermelho) para níveis de estoque.
- Páginas legais com identidade UZZI, índice de conteúdo e avisos destacados para itens pendentes; links no rodapé.
- Imagens reais de joias externas; stack Vite + React, JSX, Tailwind, lucide-react; Supabase para auth/banco.

## Decisions, constraints & rationale

- Identidade visual criada do zero a partir da logo.
- Checkout demonstrativo ("disponível em breve"), sem pagamento real; pedidos reais só aparecerão no painel quando o pagamento for ativado.
- Supabase: catálogo (6 produtos demo), favoritos e sacola por cliente, protegidos por RLS; permissões amplas do anônimo restringidas em todas as tabelas, incluindo as do painel (cupons, clientes, compras, admins) e campos de estoque.
- Acesso ao /admin bloqueado no banco (não só na tela); verificação automática de segurança do banco sem apontamentos após a adição do estoque.
- Credenciais apenas em variáveis de ambiente públicas em runtime (nunca na memória); sessão persistente com logout pelo header.
- Textos legais como base preliminar com sinalização visual do que confirmar; recomendação de revisão jurídica.
- Google OAuth configurável no Bolt (Authentication → Continue with Google), callback no Google Cloud Console; teste apenas no site publicado.
- Convenções de `.bolt/prompt` seguidas (alias `@/`, sem pacotes extras); build e tipagem validados sem erros a cada mudança.

## Open questions & assumptions

- Dados legais a confirmar: CNPJ/CPF, endereço, encarregado LGPD, foro, regras comerciais (trocas, entrega, pagamento, prazos).
- Integração real de checkout/pagamento e frete não definida.
- Google OAuth depende de cadastro do usuário no Bolt/Google Cloud.
- Catálogo com 6 produtos demo; aguarda lista real.
- Paleta creme/vinho/dourado assumida a partir da logo (sem confirmação explícita).
- Mensagem inicial do WhatsApp e horários de atendimento não confirmados.
- Conteúdo jurídico das páginas legais não revisado por advogado/assessoria.
- Fluxos de estoque ainda por definir: baixa automática em pedidos, alertas de reposição, controle por tamanho/variação.
- Senha do painel foi exposta no chat; usuário deve trocá-la ("Esqueci minha senha" ou redefinição orientada).