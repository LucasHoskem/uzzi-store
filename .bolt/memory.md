# Project memory

## Product intent & audience

- Loja ecommerce de acessórios (joias) da marca **UZZI**, construída a partir da logo fornecida pelo usuário.
- Vitrine com catálogo, busca, filtros por categoria, favoritos e sacola lateral.
- Autenticação de clientes: login/cadastro por e-mail+senha e login com conta Google (Supabase Auth).
- Público: consumidoras finais de joias/acessórios; experiência de boutique.

## Brand personality & voice

- Romântico e sofisticado; tom de boutique elegante e acolhedora.
- Nome da marca: **UZZI** (corrigido de "Unzi" após confirmação do usuário).

## Visual design & UX direction

- Paleta: creme (fundo), vinho (destaque) e dourado suave (acentos).
- Layout de navegação estilo boutique, com foco visual nas peças.
- Componentes implementados: busca, filtros por categoria, favoritos, sacola lateral (drawer) com controle de quantidade, destaque de frete grátis, newsletter e botão flutuante de WhatsApp (não sobrepondo avisos nem a sacola; acesso duplicado no rodapé).
- Tela de autenticação própria com abas/fluxos de entrar, criar conta e "continuar com Google"; campo de senha com alternância mostrar/ocultar; mensagens de erro claras caso a configuração pública não esteja disponível.
- Header reflete o estado da sessão (entrada/logout das clientes).
- Imagens reais de joias buscadas externamente para os produtos.
- Stack: Vite + React, JSX, Tailwind, lucide-react (conforme `.bolt/prompt`); Supabase para auth e banco.

## Decisions, constraints & rationale

- Identidade visual criada do zero a partir da logo (não havia base de design existente).
- Checkout demonstrativo: aviso de "disponível em breve", sem pagamento real integrado.
- Banco Supabase (Bolt Database) provisionado e configurado com: catálogo (6 produtos de demonstração), favoritos e sacola por cliente, protegidos por RLS — cada cliente acessa apenas seus próprios dados; permissões amplas herdadas foram restringidas.
- Cadastro/login por e-mail+senha habilitados; login Google integrado. Credenciais do Supabase expostas apenas via variáveis de ambiente públicas em runtime (nunca na memória); chave administrativa não exposta.
- Erro de tela em branco causado por ausência da URL do Supabase foi corrigido; a app compila sem erros.
- Sessão persistente (usuária permanece logada após retorno do Google), com logout pelo cabeçalho.
- Atendimento via WhatsApp: contato configurado em runtime, sem dados sensíveis na memória.
- Convenções globais de `.bolt/prompt` seguidas (alias `@/`, sem pacotes extras de UI/ícones).
- Nome da marca normalizado para UZZI em toda a UI; limpeza de ícones não utilizados feita após checagem de qualidade.
- Configuração do Google OAuth: no Bolt, ícone de banco de dados → Authentication → Continue with Google, colando Client ID e Client Secret do Google Cloud; copiar de lá as URLs de origem e callback para o Google Cloud Console. Teste deve ser feito no site publicado, não no preview (fonte: suporte oficial do Bolt sobre autenticação).

## Open questions & assumptions

- Integração real de checkout/pagamento e frete ainda não definida.
- Client ID, Client Secret e callback do Google precisam ser cadastrados pelo usuário no Bolt/Google Cloud (fora do código).
- Catálogo atual usa 6 produtos/imagens de demonstração no banco; aguarda lista real de produtos da loja.
- Paleta creme/vinho/dourado assumida a partir da logo (sem confirmação explícita do usuário).
- Texto da mensagem inicial do WhatsApp e horários de atendimento ainda não confirmados pelo usuário.