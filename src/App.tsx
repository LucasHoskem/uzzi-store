import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { AuthModal } from '@/components/AuthModal';
import { LegalPage } from '@/components/LegalPage';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import {
  ArrowRight,
  Heart,
  Instagram,
  LogIn,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  UserRound,
  X,
} from 'lucide-react';

type Category = 'Todos' | 'Colares' | 'Brincos' | 'Anéis' | 'Pulseiras';

type Product = {
  id: number;
  name: string;
  category: Exclude<Category, 'Todos'>;
  price: number;
  image: string;
  badge?: string;
  tone: string;
};

type CartItem = {
  product: Product;
  quantity: number;
};

const logoSrc = '/WhatsApp_Image_2026-12-13_at_18.12.27.jpeg';
const whatsappUrl = 'https://wa.me/5531982516225?text=Ol%C3%A1%2C%20quero%20conhecer%20as%20pe%C3%A7as%20da%20UZZI.';

const products: Product[] = [
  {
    id: 1,
    name: 'Colar Gota de Luz',
    category: 'Colares',
    price: 189.9,
    image: 'https://images.pexels.com/photos/27357178/pexels-photo-27357178.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Mais vendido',
    tone: 'blush',
  },
  {
    id: 2,
    name: 'Pérola Serena',
    category: 'Colares',
    price: 229.9,
    image: 'https://images.pexels.com/photos/36854162/pexels-photo-36854162.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Novo',
    tone: 'ivory',
  },
  {
    id: 3,
    name: 'Argola Aura',
    category: 'Brincos',
    price: 119.9,
    image: 'https://images.pexels.com/photos/14940718/pexels-photo-14940718.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    tone: 'sand',
  },
  {
    id: 4,
    name: 'Laço Dourado',
    category: 'Pulseiras',
    price: 159.9,
    image: 'https://images.pexels.com/photos/34444200/pexels-photo-34444200.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    tone: 'rose',
  },
  {
    id: 5,
    name: 'Ponto de Encontro',
    category: 'Colares',
    price: 199.9,
    image: 'https://images.pexels.com/photos/13292930/pexels-photo-13292930.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    tone: 'blue',
  },
  {
    id: 6,
    name: 'Brilho Sutil',
    category: 'Brincos',
    price: 139.9,
    image: 'https://images.pexels.com/photos/5442466/pexels-photo-5442466.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    tone: 'aqua',
  },
];

const categories: Category[] = ['Todos', 'Colares', 'Brincos', 'Anéis', 'Pulseiras'];

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a className={`brand ${compact ? 'brand-compact' : ''}`} href="#inicio" aria-label="UZZI joias, início">
      <span className="brand-mark">
        <img src={logoSrc} alt="Logo UZZI" />
      </span>
      {!compact && (
        <span className="brand-name">
          <strong>UZZI</strong>
          <small>acessórios</small>
        </span>
      )}
    </a>
  );
}

function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onAdd,
}: {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: number) => void;
  onAdd: (product: Product) => void;
}) {
  return (
    <article className="product-card">
      <div className={`product-image ${product.tone}`}>
        <img src={product.image} alt={product.name} />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
          type="button"
          aria-label={isFavorite ? `Remover ${product.name} dos favoritos` : `Adicionar ${product.name} aos favoritos`}
          onClick={() => onToggleFavorite(product.id)}
        >
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <button className="quick-add" type="button" onClick={() => onAdd(product)}>
          Adicionar à sacola <Plus size={14} />
        </button>
      </div>
      <div className="product-info">
        <div>
          <span className="eyebrow">{product.category}</span>
          <h3>{product.name}</h3>
        </div>
        <strong>{formatCurrency(product.price)}</strong>
      </div>
    </article>
  );
}

function Storefront() {
  const [activeCategory, setActiveCategory] = useState<Category>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) return undefined;

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) setUser(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return products.filter((product: Product) => {
      const matchesCategory = activeCategory === 'Todos' || product.category === activeCategory;
      const matchesSearch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const cartCount = cart.reduce((total: number, item: CartItem) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total: number, item: CartItem) => total + item.product.price * item.quantity, 0);

  const showToast = (message: string): void => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(event.target.value);
  };

  const handleSignOut = async (): Promise<void> => {
    if (!supabase) {
      showToast('O serviço de autenticação ainda não está configurado.');
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast('Não foi possível sair agora.');
      return;
    }
    showToast('Você saiu da sua conta.');
  };

  const toggleFavorite = (productId: number): void => {
    setFavorites((currentFavorites: number[]) =>
      currentFavorites.includes(productId)
        ? currentFavorites.filter((id: number) => id !== productId)
        : [...currentFavorites, productId],
    );
  };

  const addToCart = (product: Product): void => {
    setCart((currentCart: CartItem[]) => {
      const item = currentCart.find((cartItem: CartItem) => cartItem.product.id === product.id);
      if (item) {
        return currentCart.map((cartItem: CartItem) =>
          cartItem.product.id === product.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
        );
      }
      return [...currentCart, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
    showToast(`${product.name} foi adicionada à sua sacola.`);
  };

  const changeQuantity = (productId: number, change: number): void => {
    setCart((currentCart: CartItem[]) =>
      currentCart
        .map((item: CartItem) =>
          item.product.id === productId ? { ...item, quantity: item.quantity + change } : item,
        )
        .filter((item: CartItem) => item.quantity > 0),
    );
  };

  const scrollToCollection = (): void => {
    document.getElementById('colecao')?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  return (
    <div className="app-shell">
      <div className="announcement">
        <span>Frete grátis nas compras acima de R$ 249</span>
        <span className="announcement-detail">Embalagem especial em todos os pedidos <Sparkles size={13} /></span>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <button className="mobile-menu-button" type="button" aria-label="Abrir menu" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Logo />
          <nav className={`main-nav ${isMenuOpen ? 'is-open' : ''}`} aria-label="Navegação principal">
            <a href="#inicio" onClick={() => setIsMenuOpen(false)}>Início</a>
            <button type="button" onClick={scrollToCollection}>Coleção</button>
            <a href="#nossa-historia" onClick={() => setIsMenuOpen(false)}>Nossa história</a>
            <a href="#rodape" onClick={() => setIsMenuOpen(false)}>Contato</a>
          </nav>
          <div className="header-actions">
            <label className="search-box">
              <Search size={17} />
              <input value={searchQuery} onChange={handleSearchChange} placeholder="Buscar peças" aria-label="Buscar peças" />
            </label>
            {user ? (
              <button className="account-button" type="button" title="Clique para sair" onClick={handleSignOut}>
                <UserRound size={18} />
                <span>{user.user_metadata?.full_name?.split(' ')[0] || 'Minha conta'}</span>
              </button>
            ) : (
              <button className="account-button" type="button" onClick={() => setIsAuthOpen(true)}>
                <LogIn size={18} />
                <span>Entrar</span>
              </button>
            )}
            <button className="icon-button bag-button" type="button" aria-label={`Abrir sacola com ${cartCount} itens`} onClick={() => setIsCartOpen(true)}>
              <ShoppingBag size={20} />
              {cartCount > 0 && <span>{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <span className="section-kicker"><span /> A beleza mora nos detalhes</span>
            <h1>Peças que guardam <em>a sua história.</em></h1>
            <p>Joias delicadas para celebrar quem você é hoje — e todas as versões que ainda vai descobrir.</p>
            <div className="hero-actions">
              <button className="button button-light" type="button" onClick={scrollToCollection}>Explorar coleção <ArrowRight size={16} /></button>
              <a className="text-link text-link-light" href="#nossa-historia">Conheça a UZZI <ArrowRight size={15} /></a>
            </div>
            <div className="hero-note"><span className="note-line" /> Design autoral, feito para durar</div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame">
              <img src="https://images.pexels.com/photos/36324985/pexels-photo-36324985.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Mulher usando joias douradas em um momento especial" />
              <div className="image-stamp"><span>UZZI</span><small>desde 2021</small></div>
            </div>
            <div className="hero-floating-card"><span>01</span><p>Pequenos<br /><strong>grandes brilhos</strong></p><ArrowRight size={17} /></div>
          </div>
        </section>

        <section className="promise-strip" aria-label="Benefícios da UZZI">
          <div><Truck size={18} /><span><strong>Envio cuidadoso</strong> Para todo o Brasil</span></div>
          <div><Sparkles size={18} /><span><strong>Feito para você</strong> Curadoria afetiva</span></div>
          <div><Heart size={18} /><span><strong>Troca fácil</strong> Até 30 dias</span></div>
        </section>

        <section className="collection-section" id="colecao">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A curadoria UZZI</span>
              <h2>Escolhas que <em>brilham</em> com você.</h2>
            </div>
            <p>Cada peça é escolhida para acompanhar seus dias especiais — e deixar os comuns ainda mais bonitos.</p>
          </div>
          <div className="collection-toolbar">
            <div className="category-tabs" role="tablist" aria-label="Filtrar por categoria">
              {categories.map((category: Category) => (
                <button
                  key={category}
                  type="button"
                  className={activeCategory === category ? 'active' : ''}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <button className="filter-button" type="button" onClick={() => showToast('Use as categorias para encontrar sua próxima peça.') }><SlidersHorizontal size={15} /> Filtrar</button>
          </div>
          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((product: Product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={toggleFavorite}
                  onAdd={addToCart}
                />
              ))}
            </div>
          ) : (
            <div className="empty-products"><Search size={25} /><h3>Nenhuma peça encontrada</h3><p>Tente buscar por outro nome ou categoria.</p><button className="text-link" type="button" onClick={() => { setSearchQuery(''); setActiveCategory('Todos'); }}>Limpar busca <ArrowRight size={15} /></button></div>
          )}
          <div className="collection-footer"><span>Mostrando {visibleProducts.length} de {products.length} peças</span><button className="text-link" type="button" onClick={() => { setActiveCategory('Todos'); setSearchQuery(''); }}>Ver toda a coleção <ArrowRight size={15} /></button></div>
        </section>

        <section className="story-section" id="nossa-historia">
          <div className="story-image"><img src="https://images.pexels.com/photos/12471825/pexels-photo-12471825.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Detalhe de uma mulher usando uma joia delicada" /><span>Detalhes que<br /><em>ficam</em></span></div>
          <div className="story-copy"><span className="eyebrow">Nossa história</span><h2>O luxo de ser <em>você.</em></h2><p>A UZZI nasceu de um desejo simples: criar acessórios que não sigam tendências, mas acompanhem momentos. Peças leves, femininas e atemporais para você usar do seu jeito.</p><p className="story-signature">Com carinho,<br /><strong>UZZI</strong></p><a className="text-link" href="#rodape">Conheça nossa essência <ArrowRight size={15} /></a></div>
        </section>

        <section className="newsletter-section">
          <div className="newsletter-content"><span className="section-kicker"><span /> Um presente para você</span><h2>Receba um pouco de <em>brilho</em> na sua caixa de entrada.</h2><p>Novidades, inspirações e um mimo especial para a sua primeira compra.</p></div>
          <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); showToast('Pronto! Seu cadastro foi recebido com carinho.'); }}><label htmlFor="email">Seu melhor e-mail</label><div><input id="email" type="email" placeholder="voce@email.com" required /><button className="button button-dark" type="submit">Quero receber <ArrowRight size={16} /></button></div><small>Sem spam. Só coisas bonitas.</small></form>
        </section>
      </main>

      <footer className="site-footer" id="rodape">
        <div className="footer-top"><Logo /><p>Para todos os seus<br /><em>momentos de brilho.</em></p><div className="footer-social"><span>Fale com a UZZI</span><a className="whatsapp-footer-link" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Falar com a UZZI pelo WhatsApp"><MessageCircle size={18} /></a><a href="#instagram" aria-label="Instagram da UZZI"><Instagram size={18} /></a></div></div>
        <div className="footer-bottom"><span>© 2024 UZZI Acessórios. Feito com intenção.</span><div><a href="/politica-de-privacidade">Política de privacidade</a><a href="/termos-de-uso">Termos de uso e serviço</a></div><span>Feito para durar</span></div>
      </footer>

      <a className="whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Falar com a UZZI pelo WhatsApp"><MessageCircle size={21} /><span>Fale com a gente</span></a>

      {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} onSuccess={showToast} />}

      {toast && <div className="toast"><Sparkles size={16} /> {toast}</div>}

      {isCartOpen && <div className="cart-overlay" role="presentation" onClick={() => setIsCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Sua sacola" onClick={(event) => event.stopPropagation()}><div className="cart-header"><div><span className="eyebrow">Seu momento</span><h2>Sua sacola <span>({cartCount})</span></h2></div><button className="close-button" type="button" aria-label="Fechar sacola" onClick={() => setIsCartOpen(false)}><X size={21} /></button></div>{cart.length > 0 ? <><div className="cart-items">{cart.map((item: CartItem) => <div className="cart-item" key={item.product.id}><img src={item.product.image} alt={item.product.name} /><div className="cart-item-info"><span className="eyebrow">{item.product.category}</span><h3>{item.product.name}</h3><strong>{formatCurrency(item.product.price)}</strong><div className="quantity-control"><button type="button" aria-label="Diminuir quantidade" onClick={() => changeQuantity(item.product.id, -1)}><Minus size={13} /></button><span>{item.quantity}</span><button type="button" aria-label="Aumentar quantidade" onClick={() => changeQuantity(item.product.id, 1)}><Plus size={13} /></button></div></div></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{formatCurrency(cartTotal)}</strong></div><small>Frete calculado no checkout</small><button className="button button-dark checkout-button" type="button" onClick={() => showToast('O checkout estará disponível em breve.')}>Finalizar pedido <ArrowRight size={16} /></button></div></> : <div className="empty-cart"><div className="empty-bag"><ShoppingBag size={24} /></div><h3>Sua sacola está esperando</h3><p>Adicione peças que combinam com a sua história.</p><button className="button button-dark" type="button" onClick={() => { setIsCartOpen(false); scrollToCollection(); }}>Explorar peças <ArrowRight size={16} /></button></div>}</aside></div>}
    </div>
  );
}

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';

  if (currentPath === '/politica-de-privacidade') return <LegalPage kind="privacy" />;
  if (currentPath === '/termos-de-uso') return <LegalPage kind="terms" />;

  return <Storefront />;
}

export default App;
