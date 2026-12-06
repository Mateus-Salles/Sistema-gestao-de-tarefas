import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { requisicao } from "../services/api";
import { pegarUsuario, limparSessao } from "../services/sessao";

function Layout() {
  const usuario = pegarUsuario();
  const navigate = useNavigate();
  const ehAdmin = usuario?.nivel_acesso === "administrador";

  async function sair() {
    try {
      await requisicao("/auth/logout", "POST");
    } catch {
      // mesmo se a API falhar, a sessão local é apagada
    }
    limparSessao();
    navigate("/login");
  }

  return (
    <>
      <nav className="navbar navbar-expand navbar-dark bg-primary px-3">
        <span className="navbar-brand">Gestão de Tarefas</span>

        <div className="navbar-nav me-auto">
          <NavLink to="/" end className="nav-link">Painel</NavLink>
          <NavLink to="/clientes" className="nav-link">Clientes</NavLink>
          <NavLink to="/projetos" className="nav-link">Projetos</NavLink>
          <NavLink to="/tarefas" className="nav-link">Tarefas</NavLink>
          {ehAdmin && <NavLink to="/usuarios" className="nav-link">Usuários</NavLink>}
          {ehAdmin && <NavLink to="/modelos" className="nav-link">Modelos</NavLink>}
        </div>

        <span className="text-white me-3">{usuario?.nome}</span>
        <button className="btn btn-outline-light btn-sm" onClick={sair}>
          Sair
        </button>
      </nav>

      <main className="container mt-4">
        <Outlet />
      </main>
    </>
  );
}

export default Layout;
