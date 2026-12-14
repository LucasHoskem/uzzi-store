import { AlertCircle, ArrowLeft, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';

type LegalPageKind = 'privacy' | 'terms';

type LegalPageProps = {
  kind: LegalPageKind;
};

const legalDate = '14 de dezembro de 2026';

function LegalBrand() {
  return (
    <a className="legal-brand" href="/" aria-label="UZZI, voltar para a loja">
      <span className="legal-brand-mark"><img src="/WhatsApp_Image_2026-12-13_at_18.12.27.jpeg" alt="Logo UZZI" /></span>
      <span><strong>UZZI</strong><small>acessórios</small></span>
    </a>
  );
}

function ConfirmationNotice({ kind }: { kind: LegalPageKind }) {
  return (
    <aside className="legal-notice" role="note">
      <AlertCircle size={20} />
      <div>
        <strong>Confirmações necessárias antes da publicação</strong>
        <p>Este texto foi adaptado às funcionalidades atuais da UZZI, mas os itens abaixo precisam ser preenchidos ou revisados por você e, idealmente, por uma assessoria jurídica.</p>
        <ul>
          <li>Razão social ou nome completo, CNPJ ou CPF e endereço oficial da UZZI.</li>
          <li>Canal de privacidade, atendimento e identificação do encarregado pela LGPD.</li>
          {kind === 'terms' && <li>Regras reais de preço, estoque, entrega, trocas, devoluções, pagamento e foro.</li>}
          {kind === 'privacy' && <li>Prazo de retenção dos dados, provedores contratados e eventual uso de ferramentas de métricas.</li>}
        </ul>
      </div>
    </aside>
  );
}

function PrivacyContent() {
  return (
    <>
      <section id="controlador">
        <h2>1. Quem somos</h2>
        <p>A <strong>UZZI</strong> é a controladora dos dados pessoais tratados por meio deste site, dentro das atividades que decide realizar. Para fins de transparência, os dados de identificação da empresa devem ser confirmados antes da publicação:</p>
        <div className="legal-data-card">
          <p><strong>Nome empresarial:</strong> <mark>[CONFIRMAR razão social ou nome completo]</mark></p>
          <p><strong>CNPJ ou CPF:</strong> <mark>[CONFIRMAR]</mark></p>
          <p><strong>Endereço:</strong> <mark>[CONFIRMAR endereço completo]</mark></p>
          <p><strong>Contato de privacidade:</strong> <mark>[CONFIRMAR e-mail ou canal]</mark></p>
          <p><strong>Encarregado pelo tratamento:</strong> <mark>[CONFIRMAR nome ou informar canal do encarregado]</mark></p>
        </div>
      </section>

      <section id="dados">
        <h2>2. Quais dados podem ser tratados</h2>
        <p>De acordo com o uso que você faz da loja, podemos tratar:</p>
        <ul>
          <li><strong>Cadastro:</strong> nome, e-mail e senha. A senha é processada pelo serviço de autenticação e não fica disponível para a UZZI em texto aberto.</li>
          <li><strong>Login com Google:</strong> nome, e-mail, identificador da conta e outras informações básicas disponibilizadas pelo Google após a sua autorização. A UZZI não recebe a senha da sua conta Google.</li>
          <li><strong>Preferências:</strong> produtos favoritos e itens adicionados à sacola quando você estiver conectada.</li>
          <li><strong>Contato:</strong> informações que você decidir compartilhar ao iniciar uma conversa pelo WhatsApp ou por outro canal de atendimento.</li>
          <li><strong>Newsletter:</strong> o e-mail informado no cadastro de novidades, caso a funcionalidade seja mantida e o envio seja efetivamente ativado.</li>
          <li><strong>Dados técnicos:</strong> informações necessárias para manter a sessão, proteger o site e entender falhas, como navegador, dispositivo, endereço IP e registros de acesso, quando coletados pelos serviços utilizados.</li>
        </ul>
        <p>O site atual não processa pagamento, não conclui pedidos online e não coleta dados de cartão. Se essas funções forem adicionadas, esta política deverá ser atualizada.</p>
      </section>

      <section id="finalidades">
        <h2>3. Para que usamos os dados</h2>
        <p>O tratamento pode ocorrer para:</p>
        <ul>
          <li>criar e manter a conta, autenticar o acesso e permitir o login com Google;</li>
          <li>salvar favoritos e a sacola da cliente conectada;</li>
          <li>responder solicitações, orientar sobre produtos e prestar atendimento;</li>
          <li>enviar novidades quando houver base legal adequada e, quando necessário, consentimento;</li>
          <li>prevenir fraude, abusos, acessos indevidos e incidentes de segurança;</li>
          <li>cumprir obrigações legais e exercer direitos em processos administrativos ou judiciais.</li>
        </ul>
        <p>As bases legais aplicáveis podem incluir execução de procedimentos solicitados pela titular, cumprimento de obrigação legal, exercício regular de direitos, legítimo interesse e consentimento, conforme a finalidade e o contexto de cada tratamento.</p>
      </section>

      <section id="compartilhamento">
        <h2>4. Com quem compartilhamos</h2>
        <p>Podemos compartilhar dados apenas quando necessário para as finalidades descritas:</p>
        <ul>
          <li><strong>Supabase:</strong> infraestrutura de autenticação e banco de dados usado para manter contas, sessão, favoritos e sacola.</li>
          <li><strong>Google:</strong> quando a cliente escolhe continuar com Google, de acordo com as políticas e autorizações exibidas pelo próprio Google.</li>
          <li><strong>WhatsApp:</strong> quando a cliente decide iniciar o atendimento. Ao sair do site, o tratamento passa a seguir também as regras do WhatsApp.</li>
          <li><strong>Prestadores autorizados:</strong> somente se forem contratados para hospedagem, segurança, atendimento, comunicação, entrega ou pagamento.</li>
        </ul>
        <p>Os serviços podem realizar tratamento ou transferência internacional de dados. A UZZI deve confirmar os provedores efetivamente contratados e as garantias aplicáveis antes de publicar a versão final.</p>
      </section>

      <section id="retencao">
        <h2>5. Armazenamento e segurança</h2>
        <p>Adotamos medidas técnicas e organizacionais compatíveis com o porte e os riscos da operação, incluindo autenticação gerenciada, controle de acesso por usuário e regras para que favoritos e sacola não sejam acessados por outras clientes.</p>
        <p>Os dados são mantidos pelo tempo necessário para cumprir as finalidades desta política, atender obrigações legais e preservar direitos. Os prazos específicos de retenção ainda devem ser definidos pela UZZI, especialmente para contatos de atendimento e registros de segurança.</p>
        <p>Nenhum sistema é absolutamente seguro. Se ocorrer um incidente relevante, serão adotadas as medidas de contenção, investigação e comunicação exigidas pela legislação aplicável.</p>
      </section>

      <section id="direitos">
        <h2>6. Seus direitos</h2>
        <p>Nos termos da LGPD, você pode solicitar, conforme aplicável:</p>
        <ul>
          <li>confirmação da existência de tratamento e acesso aos dados;</li>
          <li>correção de dados incompletos, inexatos ou desatualizados;</li>
          <li>anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;</li>
          <li>portabilidade, observados os segredos comercial e industrial e a regulamentação da ANPD;</li>
          <li>informações sobre compartilhamentos e sobre a possibilidade de não fornecer consentimento;</li>
          <li>revogação do consentimento e oposição a determinados tratamentos, quando cabível.</li>
        </ul>
        <p>Para exercer seus direitos, utilize o canal <mark>[CONFIRMAR contato de privacidade]</mark>. Podemos pedir informações razoáveis para confirmar a identidade e proteger a conta.</p>
      </section>

      <section id="cookies">
        <h2>7. Cookies e tecnologias semelhantes</h2>
        <p>A aplicação pode utilizar armazenamento local e tecnologias semelhantes para manter a sessão de autenticação e preservar o funcionamento do site. O catálogo e as imagens de demonstração também podem ser carregados de serviços externos.</p>
        <p>Se a UZZI adicionar cookies de análise, publicidade ou personalização, deverá informar a finalidade, a duração, os terceiros envolvidos e, quando necessário, obter consentimento antes de ativá-los.</p>
      </section>

      <section id="atualizacoes">
        <h2>8. Atualizações e contato</h2>
        <p>Esta política pode ser atualizada para refletir mudanças na loja, nos serviços utilizados ou na legislação. A versão vigente será identificada pela data no início deste documento.</p>
        <p>Em caso de dúvidas ou solicitações, entre em contato pelo canal oficial que será confirmado pela UZZI. Esta política não substitui uma revisão jurídica específica da operação comercial.</p>
      </section>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <section id="aceite">
        <h2>1. Aceitação e escopo</h2>
        <p>Estes Termos de Uso e Serviço regulam o acesso ao site da UZZI e o uso das funcionalidades de catálogo, busca, favoritos, sacola, cadastro, autenticação e atendimento.</p>
        <p>Ao navegar pelo site, criar uma conta ou utilizar uma funcionalidade, você declara que leu estes termos. Se não concordar com eles, não utilize as funcionalidades que dependem de aceite.</p>
      </section>

      <section id="loja">
        <h2>2. Catálogo e informações da loja</h2>
        <p>A UZZI busca apresentar produtos, imagens, características e preços de forma clara. O catálogo atual contém peças de demonstração e deve ser substituído ou revisado antes do início das vendas reais.</p>
        <p>Antes de publicar a loja comercialmente, confirme:</p>
        <ul>
          <li>nome empresarial, CNPJ ou CPF e endereço do fornecedor;</li>
          <li>preços, disponibilidade, medidas, materiais, garantia e cuidados de cada peça;</li>
          <li>prazo e regiões de entrega, valor do frete e formas de pagamento;</li>
          <li>regras de troca, devolução e exercício do direito de arrependimento;</li>
          <li>canal de atendimento e prazo de resposta ao consumidor.</li>
        </ul>
        <p>As informações de oferta deverão ser mantidas de acordo com as condições efetivamente praticadas pela UZZI e com as normas de defesa do consumidor.</p>
      </section>

      <section id="conta">
        <h2>3. Conta e autenticação</h2>
        <p>Para criar uma conta, você deve fornecer informações verdadeiras e manter seus dados atualizados. A conta é pessoal e a cliente deve proteger seus meios de acesso.</p>
        <p>O login pode ocorrer por e-mail e senha ou por uma conta Google. No login com Google, a autenticação é realizada pelo Google e pela infraestrutura de autenticação conectada ao site. A UZZI não recebe a senha da conta Google.</p>
        <p>Se você identificar uso não autorizado, comunique a UZZI pelo canal oficial <mark>[CONFIRMAR contato de atendimento]</mark>. A UZZI poderá suspender acessos usados para fraude, abuso ou violação destes termos, preservando os direitos da consumidora.</p>
      </section>

      <section id="sacola">
        <h2>4. Favoritos, sacola e checkout</h2>
        <p>Favoritos e itens da sacola são recursos de organização e não representam, por si só, reserva de estoque, aprovação de crédito ou conclusão de compra.</p>
        <p>Na versão atual, o checkout é demonstrativo e não processa pagamentos nem conclui pedidos. Qualquer compra feita futuramente dependerá da apresentação prévia das condições da oferta, confirmação do pedido, preço total, frete, prazo e forma de pagamento.</p>
      </section>

      <section id="atendimento">
        <h2>5. Atendimento pelo WhatsApp</h2>
        <p>O botão de WhatsApp permite iniciar voluntariamente uma conversa com a UZZI. O envio da mensagem abre um serviço de terceiro e a conversa passa a seguir também os termos e a política de privacidade do WhatsApp.</p>
        <p>Condições comerciais, estoque, prazos e pedidos somente serão considerados confirmados após validação pelo canal oficial da UZZI, conforme o processo comercial que ainda precisa ser definido.</p>
      </section>

      <section id="responsabilidades">
        <h2>6. Responsabilidades e uso adequado</h2>
        <p>Você se compromete a utilizar o site de forma lícita, sem tentar acessar contas de terceiros, interferir no funcionamento, inserir código malicioso, praticar fraude ou usar conteúdo da UZZI sem autorização.</p>
        <p>A UZZI poderá realizar manutenção, corrigir falhas e alterar funcionalidades para melhorar o serviço. Sempre que possível, mudanças relevantes serão comunicadas de forma adequada.</p>
      </section>

      <section id="propriedade">
        <h2>7. Conteúdo e propriedade intelectual</h2>
        <p>Nome, marca, identidade visual, textos, organização da loja e elementos produzidos para a UZZI são protegidos pela legislação aplicável. O uso do site não transfere qualquer direito de propriedade intelectual para a visitante.</p>
        <p>Imagens de demonstração e materiais de terceiros devem ser substituídos ou licenciados para o catálogo comercial definitivo.</p>
      </section>

      <section id="privacidade">
        <h2>8. Privacidade</h2>
        <p>O tratamento de dados pessoais é explicado na <a className="legal-inline-link" href="/politica-de-privacidade">Política de Privacidade</a>. Ao utilizar o cadastro, favoritos, sacola ou login com Google, você reconhece que o tratamento ocorrerá conforme aquele documento e a legislação aplicável.</p>
      </section>

      <section id="disposicoes">
        <h2>9. Vigência, alterações e foro</h2>
        <p>Estes termos permanecem vigentes enquanto o site e suas funcionalidades forem disponibilizados. A UZZI poderá atualizá-los para refletir mudanças na operação ou na legislação, indicando a nova data da versão.</p>
        <p>Aplica-se a legislação brasileira, respeitados os direitos garantidos pelo Código de Defesa do Consumidor. Para relações de consumo, será observado o foro competente segundo a legislação. Para as demais situações, a UZZI deve confirmar a cidade e o estado que deseja indicar: <mark>[CONFIRMAR foro, se juridicamente aplicável]</mark>.</p>
        <p><strong>Data da versão:</strong> {legalDate}</p>
      </section>
    </>
  );
}

export function LegalPage({ kind }: LegalPageProps) {
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? 'Política de Privacidade' : 'Termos de Uso e Serviço';
  const subtitle = isPrivacy
    ? 'Como a UZZI trata dados pessoais, autenticação e preferências dentro da loja.'
    : 'As regras para navegar, criar uma conta e usar os recursos da loja UZZI.';

  return (
    <div className="legal-page">
      <header className="legal-header">
        <LegalBrand />
        <a className="legal-back-link" href="/"><ArrowLeft size={15} /> Voltar para a loja</a>
      </header>
      <main className="legal-main">
        <div className="legal-hero">
          <div className="legal-hero-icon">{isPrivacy ? <ShieldCheck size={22} /> : <FileText size={22} />}</div>
          <span className="section-kicker"><span /> UZZI acessórios</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <small>Última atualização: {legalDate}</small>
        </div>
        <div className="legal-layout">
          <aside className="legal-sidebar">
            <span>Índice</span>
            {isPrivacy ? <><a href="#controlador">Quem somos</a><a href="#dados">Dados tratados</a><a href="#finalidades">Finalidades</a><a href="#compartilhamento">Compartilhamento</a><a href="#direitos">Direitos</a><a href="#cookies">Cookies</a><a href="#atualizacoes">Atualizações</a></> : <><a href="#aceite">Aceitação</a><a href="#loja">Catálogo e ofertas</a><a href="#conta">Conta e login</a><a href="#sacola">Sacola e checkout</a><a href="#atendimento">WhatsApp</a><a href="#responsabilidades">Responsabilidades</a><a href="#disposicoes">Vigência e foro</a></>}
          </aside>
          <article className="legal-content">
            <ConfirmationNotice kind={kind} />
            {isPrivacy ? <PrivacyContent /> : <TermsContent />}
            <div className="legal-final-note"><CheckCircle2 size={18} /><span>Documento informativo adaptado às funcionalidades atuais da UZZI. Confirme os campos sinalizados antes de publicar a loja comercialmente.</span></div>
          </article>
        </div>
      </main>
      <footer className="legal-footer"><LegalBrand /><span>© 2026 UZZI Acessórios</span><div><a href="/politica-de-privacidade">Privacidade</a><a href="/termos-de-uso">Termos</a></div></footer>
    </div>
  );
}
