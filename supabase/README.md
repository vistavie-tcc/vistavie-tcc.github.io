# Credenciais da VIS TA VIE

O Supabase Auth valida e-mail e senha. A migração em migrations/ permite que cada conta leia somente o próprio papel ativo. Cadastros públicos e acesso anônimo ficam desabilitados.

1. Crie os usuários em Authentication → Users → Add user → Create new user. Use senhas distintas.
2. Atribua pelo SQL Editor o papel rh ou colaborador na tabela public.perfis_acesso, usando o UUID do usuário. Para revogar, defina ativo = false.
3. js/auth-config.js contém a URL do projeto e a chave publicável. Guarde senhas e chaves privadas fora do GitHub.

Os painéis usam exemplos locais. Para convites ou recuperação de senha automatizada por e-mail, configure SMTP.

O SDK @supabase/supabase-js 2.119.2 está em js/supabase-2.119.2.js junto à licença.
