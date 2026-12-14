# Project memory

## Product intent & audience

- Loja ecommerce de acessórios (joias) da marca **UZZI**; vitrine com catálogo, busca, filtros, favoritos, sacola lateral e autenticação (e-mail+senha e Google via Supabase).
- Público: consumidoras finais; experiência de boutique elegante.
- Páginas legais públicas criadas: **/politica-de-privacidade** (Política de Privacidade) e **/termos-de-uso** (Termos de Uso e Serviço), acessíveis sem login, com textos baseados em LGPD, CDC, comércio eletrônico e nas práticas reais da loja (Google Auth, Supabase, WhatsApp, favoritos, sacola).

## Brand personality & voice

- Romântico e sofisticado; tom de boutique elegante e acolhedora.
- Nome da marca: **UZZI**.

## Visual design & UX direction

- Paleta: creme (fundo), vinho (destaque), dourado suave (acentos).
- Páginas legais seguem a identidade UZZI (layout boutique, responsivo), com índice de conteúdo e avisos destacados para itens pendentes de confirmação; links adicionados ao rodapé.
- Componentes existentes: busca, filtros, favoritos, sacola drawer com quantidade, destaque de frete grátis, newsletter, botão flutuante de WhatsApp (sem sobrepor avisos/sacola; acesso duplicado no rodapé), tela de autenticação com abas entrar/criar conta/Google e mostrar/ocultar senha; header reflete sessão.
- Imagens reais de joias externas; stack Vite + React, JSX, Tailwind, lucide-react (conforme `.bolt/prompt`); Supabase para auth/banco.

## Decisions, constraints & rationale

- Identidade visual criada do zero a partir da logo.
- Checkout demonstrativo ("disponível em breve"), sem pagamento real.
- Banco Supabase com catálogo (6 produtos demo), favoritos e sacola por cliente, protegidos por RLS (acesso somente aos próprios dados); permissões amplas herdadas foram restringidas.
- Credenciais apenas em variáveis de ambiente públicas em runtime (nunca na memória); chave administrativa não exposta; sessão persistente com logout pelo header.
- Textos legais redigidos pela IA como base preliminar, com sinalização visual das informações comerciais/jurídicas a confirmar pelo usuário (CNPJ/CPF, endereço, contato de privacidade/encarregado LGPD, regras de troca, entrega, pagamento, foro); recomendação de revisão jurídica antes da publicação.
- Google OAuth configurável no Bolt (Authentication → Continue with Google); URLs de origem/callback copiadas para o Google Cloud Console; teste apenas no site publicado.
- Convenções de `.bolt/prompt` seguidas (alias `@/`, sem pacotes extras de UI/ícones); limpeza de ícones não utilizados feita.

## Open questions & assumptions

- Dados legais da loja a confirmar pelo usuário: CNPJ/CPF, endereço, contato do encarregado LGPD, foro de eleição, regras comerciais (trocas, entrega, pagamento, prazos).
- Integração real de checkout/pagamento e frete ainda não definida.
- Configuração do Google OAuth (Client ID/Secret/callback) depende de cadastro do usuário no Bolt/Google Cloud.
- Catálogo usa 6 produtos de demonstração; aguarda lista real.
- Paleta creme/vinho/dourado assumida a partir da logo (sem confirmação explícita).
- Mensagem inicial do WhatsApp e horários de atendimento não confirmados.
- Conteúdo jurídico das páginas legais ainda não revisado por advogado/assessoria.