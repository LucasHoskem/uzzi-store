import { useState, type FormEvent } from 'react';
import { ArrowRight, Chrome, Eye, EyeOff, Sparkles, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type AuthMode = 'login' | 'signup';

type AuthModalProps = {
  onClose: () => void;
  onSuccess: (message: string) => void;
};

const getAuthErrorMessage = (message: string): string => {
  if (message.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (message.includes('already registered')) return 'Este e-mail já possui uma conta.';
  if (message.includes('Password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (message.includes('Unable to validate email')) return 'Confira se o e-mail foi digitado corretamente.';
  return 'Não foi possível concluir agora. Tente novamente.';
};

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async (): Promise<void> => {
    setError('');
    if (!supabase) {
      setError('O serviço de autenticação ainda não está configurado.');
      return;
    }
    setIsLoading(true);
    const { error: googleError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (googleError) {
      setError(getAuthErrorMessage(googleError.message));
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError('');

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Digite seu nome para criar a conta.');
      return;
    }

    if (!supabase) {
      setError('O serviço de autenticação ainda não está configurado.');
      return;
    }

    setIsLoading(true);
    const result = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { full_name: name.trim() } } });

    if (result.error) {
      setError(getAuthErrorMessage(result.error.message));
      setIsLoading(false);
      return;
    }

    onSuccess(mode === 'login' ? 'Você entrou na sua conta.' : 'Sua conta foi criada com sucesso.');
    setIsLoading(false);
    onClose();
  };

  const switchMode = (): void => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setError('');
  };

  return (
    <div className="auth-overlay" role="presentation" onClick={onClose}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(event) => event.stopPropagation()}>
        <button className="auth-close" type="button" aria-label="Fechar login" onClick={onClose}><X size={19} /></button>
        <div className="auth-heading">
          <span className="eyebrow"><Sparkles size={13} /> Um espaço só seu</span>
          <h2 id="auth-title">{mode === 'login' ? 'Bem-vinda de volta.' : 'Crie sua conta.'}</h2>
          <p>{mode === 'login' ? 'Entre para acompanhar seus pedidos e guardar suas peças favoritas.' : 'Salve seus favoritos e acompanhe cada pedido com carinho.'}</p>
        </div>

        <button className="google-button" type="button" onClick={handleGoogleLogin} disabled={isLoading}>
          <Chrome size={17} /> Continuar com Google
        </button>
        <div className="auth-divider"><span>ou entre com seu e-mail</span></div>

        <form className="auth-form" onSubmit={handleEmailSubmit}>
          {mode === 'signup' && <label>Seu nome<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Como podemos chamar você?" autoComplete="name" required /></label>}
          <label>E-mail<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="voce@email.com" autoComplete="email" required /></label>
          <label>Senha<div className="password-field"><input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} placeholder="Sua senha" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required /><button type="button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-dark auth-submit" type="submit" disabled={isLoading}>{isLoading ? 'Aguarde...' : mode === 'login' ? 'Entrar na minha conta' : 'Criar minha conta'} <ArrowRight size={16} /></button>
        </form>

        <p className="auth-switch">{mode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'} <button type="button" onClick={switchMode}>{mode === 'login' ? 'Criar agora' : 'Entrar'}</button></p>
      </section>
    </div>
  );
}
