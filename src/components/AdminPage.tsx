import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Boxes,
  Eye,
  EyeOff,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

const ADMIN_EMAIL = 'contato.byuzzi@gmail.com';

const categories = ['Colares', 'Brincos', 'Anéis', 'Pulseiras'] as const;
type Category = (typeof categories)[number];

type DbProduct = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  image_url: string;
  badge: string | null;
  is_active: boolean;
  stock: number;
};

type Coupon = {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_subtotal: number;
  expires_at: string | null;
  usage_limit: number | null;
  usage_count: number;
  is_active: boolean;
};

type Order = {
  id: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  subtotal: number;
  shipping_amount: number;
  total: number;
  coupon_code: string | null;
  created_at: string;
};

type OrderItem = {
  id: string;
  order_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
};

type Customer = {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
  last_sign_in_at: string | null;
};

const orderStatuses = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'] as const;
const statusLabels: Record<string, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pagamento aprovado',
  processing: 'Em preparação',
  shipped: 'Enviado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value));

const slugify = (value: string): string =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const getAdminErrorMessage = (message: string): string => {
  if (message.includes('duplicate key')) return 'Já existe um registro com esse código ou link. Escolha outro valor.';
  if (message.includes('row-level security') || message.includes('permission denied')) {
    return 'Sua conta não tem permissão de administradora para essa ação.';
  }
  return 'Não foi possível concluir a ação agora. Tente novamente.';
};

type ProductForm = {
  id: number | null;
  name: string;
  category: Category;
  price: string;
  image_url: string;
  badge: string;
  stock: string;
  is_active: boolean;
};

const emptyProductForm: ProductForm = {
  id: null,
  name: '',
  category: 'Colares',
  price: '',
  image_url: '',
  badge: '',
  stock: '0',
  is_active: true,
};

type CouponForm = {
  id: string | null;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: string;
  minimum_subtotal: string;
  expires_at: string;
  usage_limit: string;
  is_active: boolean;
};

const emptyCouponForm: CouponForm = {
  id: null,
  code: '',
  discount_type: 'percentage',
  discount_value: '',
  minimum_subtotal: '0',
  expires_at: '',
  usage_limit: '',
  is_active: true,
};

type TabKey = 'products' | 'stock' | 'coupons' | 'orders' | 'customers';

function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('products');
  const [toast, setToast] = useState('');

  const [products, setProducts] = useState<DbProduct[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [productForm, setProductForm] = useState<ProductForm | null>(null);
  const [couponForm, setCouponForm] = useState<CouponForm | null>(null);

  const showToast = useCallback((message: string): void => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setIsCheckingSession(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setUser(data.session?.user ?? null);
        setIsCheckingSession(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) setUser(session?.user ?? null);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const isAdmin = user?.email?.trim().toLowerCase() === ADMIN_EMAIL;

  const loadAll = useCallback(async (): Promise<void> => {
    if (!supabase) return;
    setIsLoadingData(true);
    setDataError('');

    const [productsResult, couponsResult, ordersResult, orderItemsResult, customersResult] = await Promise.all([
      supabase.from('products').select('*').order('id'),
      supabase.from('coupons').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('order_items').select('*'),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    ]);

    const failed = [productsResult, couponsResult, ordersResult, orderItemsResult, customersResult].find((r) => r.error);
    if (failed) {
      setDataError('Não foi possível carregar os dados do painel agora. Tente novamente.');
    }

    if (productsResult.data) setProducts(productsResult.data as DbProduct[]);
    if (couponsResult.data) setCoupons(couponsResult.data as Coupon[]);
    if (ordersResult.data) setOrders(ordersResult.data as Order[]);
    if (orderItemsResult.data) setOrderItems(orderItemsResult.data as OrderItem[]);
    if (customersResult.data) setCustomers(customersResult.data as Customer[]);
    setIsLoadingData(false);
  }, []);

  useEffect(() => {
    if (isAdmin) void loadAll();
  }, [isAdmin, loadAll]);

  const handleSignOut = async (): Promise<void> => {
    if (!supabase) return;
    await supabase.auth.signOut();
    showToast('Você saiu do painel.');
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!supabase || !productForm) return;

    const price = Number(productForm.price.replace(',', '.'));
    if (!Number.isFinite(price) || price < 0) {
      showToast('Informe um preço válido.');
      return;
    }

    const stock = Number(productForm.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      showToast('Informe um estoque válido (número inteiro a partir de zero).');
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category,
      price,
      image_url: productForm.image_url.trim(),
      badge: productForm.badge.trim() || null,
      stock,
      is_active: productForm.is_active,
    };

    const result = productForm.id
      ? await supabase.from('products').update(payload).eq('id', productForm.id)
      : await supabase.from('products').insert({ ...payload, slug: slugify(payload.name) });

    if (result.error) {
      showToast(getAdminErrorMessage(result.error.message));
      return;
    }

    showToast(productForm.id ? 'Peça atualizada com sucesso.' : 'Peça adicionada à coleção.');
    setProductForm(null);
    await loadAll();
  };

  const deleteProduct = async (product: DbProduct): Promise<void> => {
    if (!supabase) return;
    if (!window.confirm(`Remover "${product.name}" da coleção? Essa ação não pode ser desfeita.`)) return;

    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) {
      showToast(getAdminErrorMessage(error.message));
      return;
    }
    showToast('Peça removida.');
    await loadAll();
  };

  const saveCoupon = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!supabase || !couponForm) return;

    const discountValue = Number(couponForm.discount_value.replace(',', '.'));
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      showToast('Informe um valor de desconto válido.');
      return;
    }
    if (couponForm.discount_type === 'percentage' && discountValue > 100) {
      showToast('O desconto em porcentagem vai até 100.');
      return;
    }

    const payload = {
      code: couponForm.code.trim().toUpperCase(),
      discount_type: couponForm.discount_type,
      discount_value: discountValue,
      minimum_subtotal: Number(couponForm.minimum_subtotal.replace(',', '.')) || 0,
      expires_at: couponForm.expires_at ? new Date(couponForm.expires_at).toISOString() : null,
      usage_limit: couponForm.usage_limit ? Number(couponForm.usage_limit) : null,
      is_active: couponForm.is_active,
    };

    const result = couponForm.id
      ? await supabase.from('coupons').update(payload).eq('id', couponForm.id)
      : await supabase.from('coupons').insert(payload);

    if (result.error) {
      showToast(getAdminErrorMessage(result.error.message));
      return;
    }

    showToast(couponForm.id ? 'Cupom atualizado.' : 'Cupom criado com sucesso.');
    setCouponForm(null);
    await loadAll();
  };

  const deleteCoupon = async (coupon: Coupon): Promise<void> => {
    if (!supabase) return;
    if (!window.confirm(`Excluir o cupom ${coupon.code}?`)) return;

    const { error } = await supabase.from('coupons').delete().eq('id', coupon.id);
    if (error) {
      showToast(getAdminErrorMessage(error.message));
      return;
    }
    showToast('Cupom excluído.');
    await loadAll();
  };

  const updateOrderStatus = async (orderId: string, status: string): Promise<void> => {
    if (!supabase) return;
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) {
      showToast(getAdminErrorMessage(error.message));
      return;
    }
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status } : order)));
    showToast('Status do pedido atualizado.');
  };

  if (!supabase) {
    return (
      <div className="admin-page">
        <section className="admin-login-card">
          <span className="eyebrow"><Sparkles size={13} /> Painel UZZI</span>
          <h1>Área da administração.</h1>
          <p>O serviço de dados ainda não está configurado. Tente novamente mais tarde.</p>
        </section>
      </div>
    );
  }

  if (isCheckingSession) {
    return <div className="admin-page admin-loading">Carregando…</div>;
  }

  if (!user) {
    return <AdminLogin onSuccess={showToast} />;
  }

  if (!isAdmin) {
    return (
      <div className="admin-page">
        <section className="admin-login-card">
          <span className="eyebrow"><Sparkles size={13} /> Painel UZZI</span>
          <h1>Acesso restrito.</h1>
          <p>Esta área é exclusiva da administração da loja. Faça login com o e-mail administrativo autorizado.</p>
          <button className="button button-dark" type="button" onClick={handleSignOut}>Sair da conta <X size={15} /></button>
        </section>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string; icon: typeof Package; count: number }[] = [
    { key: 'products', label: 'Produtos', icon: Package, count: products.length },
    { key: 'stock', label: 'Estoque', icon: Boxes, count: products.reduce((total, product) => total + product.stock, 0) },
    { key: 'coupons', label: 'Cupons', icon: Ticket, count: coupons.length },
    { key: 'orders', label: 'Compras', icon: ShoppingBag, count: orders.length },
    { key: 'customers', label: 'Clientes', icon: Users, count: customers.length },
  ];

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand">
            <span className="eyebrow"><Sparkles size={13} /> Painel UZZI</span>
            <strong>Administração da loja</strong>
          </div>
          <div className="admin-header-actions">
            <a className="admin-back-link" href="/"><ArrowLeft size={15} /> Ver a loja</a>
            <button className="admin-signout" type="button" onClick={handleSignOut}>Sair</button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <nav className="admin-tabs" aria-label="Seções do painel">
          {tabs.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              type="button"
              className={activeTab === key ? 'active' : ''}
              onClick={() => setActiveTab(key)}
            >
              <Icon size={16} /> {label} <span>({count})</span>
            </button>
          ))}
        </nav>

        {dataError && <p className="admin-error-banner" role="alert">{dataError}</p>}
        {isLoadingData && <p className="admin-loading-inline">Carregando dados…</p>}

        {activeTab === 'products' && (
          <section className="admin-section">
            <div className="admin-section-head">
              <h1>Produtos da coleção</h1>
              <button
                className="button button-dark"
                type="button"
                onClick={() => setProductForm(productForm ? null : { ...emptyProductForm })}
              >
                {productForm ? <><X size={15} /> Cancelar</> : <><Plus size={15} /> Nova peça</>}
              </button>
            </div>

            {productForm && (
              <form className="admin-form" onSubmit={saveProduct}>
                <label>
                  Nome da peça
                  <input
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    required
                    minLength={2}
                  />
                </label>
                <label>
                  Categoria
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value as Category })}
                  >
                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </label>
                <label>
                  Preço (R$)
                  <input
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    inputMode="decimal"
                    placeholder="189.90"
                    required
                  />
                </label>
                <label>
                  Link da imagem
                  <input
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    placeholder="https://…"
                    required
                  />
                </label>
                <label>
                  Etiqueta (opcional)
                  <input
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                    placeholder="Novo, Mais vendido…"
                  />
                </label>
                <label>
                  Estoque (unidades)
                  <input
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value.replace(/\D/g, '') })}
                    inputMode="numeric"
                    placeholder="0"
                    required
                  />
                </label>
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })}
                  />
                  Visível na loja
                </label>
                <button className="button button-dark" type="submit" disabled={isLoadingData}>
                  {productForm.id ? 'Salvar alterações' : 'Adicionar peça'}
                </button>
              </form>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Peça</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th>Status</th><th>Ações</th></tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-cell">
                          <img src={product.image_url} alt="" />
                          <div>
                            <strong>{product.name}</strong>
                            {product.badge && <small>{product.badge}</small>}
                          </div>
                        </div>
                      </td>
                      <td>{product.category}</td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>
                        <span className={`admin-stock-tag ${product.stock === 0 ? 'is-out' : product.stock <= 3 ? 'is-low' : ''}`}>
                          {product.stock} un.
                        </span>
                      </td>
                      <td>
                        <span className={`admin-status ${product.is_active ? 'is-on' : 'is-off'}`}>
                          {product.is_active ? 'Visível' : 'Oculta'}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            aria-label={`Editar ${product.name}`}
                            onClick={() => setProductForm({
                              id: product.id,
                              name: product.name,
                              category: (categories as readonly string[]).includes(product.category)
                                ? product.category as Category
                                : 'Colares',
                              price: String(product.price),
                              image_url: product.image_url,
                              badge: product.badge ?? '',
                              stock: String(product.stock),
                              is_active: product.is_active,
                            })}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="is-danger"
                            aria-label={`Remover ${product.name}`}
                            onClick={() => void deleteProduct(product)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr><td colSpan={6} className="admin-empty">Nenhuma peça cadastrada ainda.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'stock' && <StockSection products={products} showToast={showToast} onSaved={loadAll} />}

        {activeTab === 'coupons' && (
          <section className="admin-section">
            <div className="admin-section-head">
              <h1>Cupons de desconto</h1>
              <button
                className="button button-dark"
                type="button"
                onClick={() => setCouponForm(couponForm ? null : { ...emptyCouponForm })}
              >
                {couponForm ? <><X size={15} /> Cancelar</> : <><Plus size={15} /> Novo cupom</>}
              </button>
            </div>

            {couponForm && (
              <form className="admin-form" onSubmit={saveCoupon}>
                <label>
                  Código
                  <input
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                    placeholder="UZZI10"
                    required
                    minLength={3}
                  />
                </label>
                <label>
                  Tipo de desconto
                  <select
                    value={couponForm.discount_type}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value as CouponForm['discount_type'] })}
                  >
                    <option value="percentage">Porcentagem (%)</option>
                    <option value="fixed">Valor fixo (R$)</option>
                  </select>
                </label>
                <label>
                  {couponForm.discount_type === 'percentage' ? 'Desconto (%)' : 'Desconto (R$)'}
                  <input
                    value={couponForm.discount_value}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })}
                    inputMode="decimal"
                    placeholder="10"
                    required
                  />
                </label>
                <label>
                  Compra mínima (R$)
                  <input
                    value={couponForm.minimum_subtotal}
                    onChange={(e) => setCouponForm({ ...couponForm, minimum_subtotal: e.target.value })}
                    inputMode="decimal"
                    placeholder="0"
                  />
                </label>
                <label>
                  Validade (opcional)
                  <input
                    type="datetime-local"
                    value={couponForm.expires_at}
                    onChange={(e) => setCouponForm({ ...couponForm, expires_at: e.target.value })}
                  />
                </label>
                <label>
                  Limite de usos (opcional)
                  <input
                    value={couponForm.usage_limit}
                    onChange={(e) => setCouponForm({ ...couponForm, usage_limit: e.target.value.replace(/\D/g, '') })}
                    inputMode="numeric"
                    placeholder="Sem limite"
                  />
                </label>
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={couponForm.is_active}
                    onChange={(e) => setCouponForm({ ...couponForm, is_active: e.target.checked })}
                  />
                  Cupom ativo
                </label>
                <button className="button button-dark" type="submit" disabled={isLoadingData}>
                  {couponForm.id ? 'Salvar alterações' : 'Criar cupom'}
                </button>
              </form>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Código</th><th>Desconto</th><th>Usos</th><th>Validade</th><th>Status</th><th>Ações</th></tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id}>
                      <td><span className="admin-coupon-code">{coupon.code}</span></td>
                      <td>
                        {coupon.discount_type === 'percentage'
                          ? `${coupon.discount_value}%`
                          : formatCurrency(coupon.discount_value)}
                        {coupon.minimum_subtotal > 0 && <small> acima de {formatCurrency(coupon.minimum_subtotal)}</small>}
                      </td>
                      <td>{coupon.usage_count}{coupon.usage_limit ? ` / ${coupon.usage_limit}` : ''}</td>
                      <td>{coupon.expires_at ? formatDate(coupon.expires_at) : 'Sem validade'}</td>
                      <td>
                        <span className={`admin-status ${coupon.is_active ? 'is-on' : 'is-off'}`}>
                          {coupon.is_active ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            aria-label={`Editar cupom ${coupon.code}`}
                            onClick={() => setCouponForm({
                              id: coupon.id,
                              code: coupon.code,
                              discount_type: coupon.discount_type,
                              discount_value: String(coupon.discount_value),
                              minimum_subtotal: String(coupon.minimum_subtotal),
                              expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 16) : '',
                              usage_limit: coupon.usage_limit ? String(coupon.usage_limit) : '',
                              is_active: coupon.is_active,
                            })}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="is-danger"
                            aria-label={`Excluir cupom ${coupon.code}`}
                            onClick={() => void deleteCoupon(coupon)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {coupons.length === 0 && (
                    <tr><td colSpan={6} className="admin-empty">Nenhum cupom criado ainda.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="admin-section">
            <div className="admin-section-head">
              <h1>Compras realizadas</h1>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Pedido</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const items = orderItems.filter((item) => item.order_id === order.id);
                    return (
                      <tr key={order.id}>
                        <td>
                          <strong>#{order.id.slice(0, 8)}</strong>
                          <small>{formatDate(order.created_at)}</small>
                          {order.coupon_code && <small>Cupom {order.coupon_code}</small>}
                        </td>
                        <td>
                          <strong>{order.customer_name}</strong>
                          <small>{order.customer_email}</small>
                        </td>
                        <td>
                          {items.length > 0
                            ? items.map((item) => (
                              <small key={item.id} className="admin-item-line">
                                {item.quantity}× {item.product_name}
                              </small>
                            ))
                            : <small>—</small>}
                        </td>
                        <td>{formatCurrency(order.total)}</td>
                        <td>
                          <select
                            className="admin-status-select"
                            value={order.status}
                            onChange={(e) => void updateOrderStatus(order.id, e.target.value)}
                          >
                            {orderStatuses.map((status) => (
                              <option key={status} value={status}>{statusLabels[status]}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="admin-empty">
                        Nenhuma compra registrada ainda. O checkout da loja ainda é demonstrativo — os pedidos aparecerão aqui quando o pagamento real for ativado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'customers' && (
          <section className="admin-section">
            <div className="admin-section-head">
              <h1>Clientes cadastradas</h1>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Cliente</th><th>E-mail</th><th>Cadastro</th><th>Último acesso</th></tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td><strong>{customer.display_name || 'Sem nome'}</strong></td>
                      <td>{customer.email}</td>
                      <td>{formatDate(customer.created_at)}</td>
                      <td>{customer.last_sign_in_at ? formatDate(customer.last_sign_in_at) : '—'}</td>
                    </tr>
                  ))}
                  {customers.length === 0 && (
                    <tr><td colSpan={4} className="admin-empty">Nenhuma cliente cadastrada ainda.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {toast && <div className="toast"><Sparkles size={16} /> {toast}</div>}
    </div>
  );
}

function StockSection({
  products,
  showToast,
  onSaved,
}: {
  products: DbProduct[];
  showToast: (message: string) => void;
  onSaved: () => Promise<void>;
}) {
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const draftFor = (product: DbProduct): string => drafts[product.id] ?? String(product.stock);

  const setDraft = (productId: number, value: string): void => {
    setDrafts((current) => ({ ...current, [productId]: value.replace(/\D/g, '') }));
  };

  const saveStock = async (product: DbProduct): Promise<void> => {
    if (!supabase) return;
    const stock = Number(draftFor(product));
    if (!Number.isInteger(stock) || stock < 0) {
      showToast('Informe um número inteiro a partir de zero.');
      return;
    }
    if (stock === product.stock) return;

    const { error } = await supabase.from('products').update({ stock }).eq('id', product.id);
    if (error) {
      showToast(getAdminErrorMessage(error.message));
      return;
    }
    showToast(`Estoque de "${product.name}" atualizado para ${stock} un.`);
    setDrafts((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    await onSaved();
  };

  const lowStock = products.filter((product) => product.stock <= 3);

  return (
    <section className="admin-section">
      <div className="admin-section-head">
        <h1>Controle de estoque</h1>
        {lowStock.length > 0 && (
          <span className="admin-stock-alert">
            {lowStock.length === 1
              ? '1 peça com estoque baixo ou zerado'
              : `${lowStock.length} peças com estoque baixo ou zerado`}
          </span>
        )}
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Peça</th><th>Estoque atual</th><th>Ajustar quantidade</th></tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const draft = draftFor(product);
              return (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      <img src={product.image_url} alt="" />
                      <div>
                        <strong>{product.name}</strong>
                        <small>{product.category}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`admin-stock-tag ${product.stock === 0 ? 'is-out' : product.stock <= 3 ? 'is-low' : ''}`}>
                      {product.stock} un.
                    </span>
                  </td>
                  <td>
                    <div className="admin-stock-editor">
                      <button type="button" aria-label={`Retirar uma unidade de ${product.name}`} onClick={() => setDraft(product.id, String(Math.max(0, (Number(draft) || 0) - 1)))}>−</button>
                      <input
                        value={draft}
                        onChange={(e) => setDraft(product.id, e.target.value)}
                        inputMode="numeric"
                        aria-label={`Estoque de ${product.name}`}
                      />
                      <button type="button" aria-label={`Acrescentar uma unidade de ${product.name}`} onClick={() => setDraft(product.id, String((Number(draft) || 0) + 1))}>+</button>
                      <button
                        className="admin-stock-save"
                        type="button"
                        disabled={Number(draft) === product.stock}
                        onClick={() => void saveStock(product)}
                      >
                        Salvar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr><td colSpan={3} className="admin-empty">Nenhuma peça cadastrada ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AdminLogin({ onSuccess }: { onSuccess: (message: string) => void }) {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError('');
    setHint('');

    if (!supabase) {
      setError('O serviço de autenticação ainda não está configurado.');
      return;
    }

    setIsLoading(true);
    const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (!loginError) {
      onSuccess('Bem-vinda de volta ao painel.');
      setIsLoading(false);
      return;
    }

    // First access: create the admin account on the fly so no password is
    // ever stored in code. Only the allowlisted e-mail is accepted.
    if (
      loginError.message.includes('Invalid login credentials')
      && email.trim().toLowerCase() === ADMIN_EMAIL
      && password.length >= 6
    ) {
      const { error: createError } = await supabase.auth.signUp({
        email: ADMIN_EMAIL,
        password,
        options: { data: { full_name: 'UZZI Admin' } },
      });

      if (createError) {
        setError('Não foi possível preparar o acesso administrativo. Tente novamente.');
        setIsLoading(false);
        return;
      }

      setHint('Acesso administrativo criado. Entre novamente com a mesma senha para abrir o painel.');
      setPassword('');
      setIsLoading(false);
      return;
    }

    setError('E-mail ou senha incorretos.');
    setIsLoading(false);
  };

  return (
    <div className="admin-page">
      <section className="admin-login-card">
        <span className="eyebrow"><Sparkles size={13} /> Painel UZZI</span>
        <h1>Área da administração.</h1>
        <p>Entre com o e-mail administrativo autorizado para gerenciar produtos, cupons, compras e clientes.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            E-mail
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" required />
          </label>
          <label>
            Senha
            <span className="password-field">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                minLength={6}
                required
              />
              <button type="button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {hint && <p className="admin-hint" role="status">{hint}</p>}
          <button className="button button-dark auth-submit" type="submit" disabled={isLoading}>
            {isLoading ? 'Aguarde…' : 'Entrar no painel'}
          </button>
        </form>
        <a className="admin-back-link admin-back-centered" href="/"><ArrowLeft size={15} /> Voltar para a loja</a>
      </section>
    </div>
  );
}

export { AdminPage };
