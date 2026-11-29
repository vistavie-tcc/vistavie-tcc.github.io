'use strict';

const Auth = (() => {
  const chaveSessao = 'vis-ta-vie.auth-supabase';
  let conexao;
  let encerramento;

  function cliente() {
    if (!conexao) conexao = conectar();
    return conexao;
  }

  async function conectar() {
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(CONFIG_AUTH.url) ||
        !/^sb_publishable_[A-Za-z0-9_-]+$/.test(CONFIG_AUTH.chavePublicavel)) {
      throw new Error('Configuração de autenticação inválida.');
    }
    const script = document.createElement('script');
    script.src = new URL('./js/supabase-2.119.2.js', document.baseURI);
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    return window.supabase.createClient(CONFIG_AUTH.url, CONFIG_AUTH.chavePublicavel, {
      auth: { storage: window.sessionStorage, storageKey: chaveSessao, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }

  async function perfil(db) {
    const { data, error } = await db.auth.getUser();
    if (error || !data?.user) return null;
    const { data: permissao, error: bloqueio } = await db.from('perfis_acesso')
      .select('papel').eq('usuario_id', data.user.id).maybeSingle();
    if (bloqueio || !['rh', 'colaborador'].includes(permissao?.papel)) return null;
    return { id: data.user.id, email: data.user.email, papel: permissao.papel };
  }

  function sair() {
    if (!encerramento) {
      encerramento = cliente().then(db => db.auth.signOut({ scope: 'local' })).finally(() => {
        window.sessionStorage.removeItem(chaveSessao);
        encerramento = undefined;
      });
    }
    return encerramento;
  }

  async function entrar(email, password, papel) {
    if (encerramento) await encerramento.catch(() => {});
    const db = await cliente();
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) return null;
    const usuario = await perfil(db);
    if (usuario?.papel === papel) return usuario;
    await sair();
    return null;
  }

  return {
    ativo: CONFIG_AUTH.ativo,
    entrar,
    sair,
    restaurar: async () => perfil(await cliente()),
    aoEncerrar: async callback => (await cliente()).auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') callback();
    }),
  };
})();
