import { useEffect, useState } from "react";
import { requisicao } from "../services/api";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nivel, setNivel] = useState("colaborador");
  const [erro, setErro] = useState("");
  const [atualizar, setAtualizar] = useState(0);

  useEffect(() => {
    requisicao("/usuarios")
      .then((resposta) => setUsuarios(resposta.dados))
      .catch((e) => setErro(e.message));
  }, [atualizar]);

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");

    try {
      await requisicao("/usuarios", "POST", { nome, email, senha, nivel_acesso: nivel });
      setNome("");
      setEmail("");
      setSenha("");
      setNivel("colaborador");
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function trocarStatus(usuario) {
    const novoStatus = usuario.status === "ativo" ? "inativo" : "ativo";

    try {
      await requisicao(`/usuarios/${usuario.id_usuario}/status`, "PATCH", { status: novoStatus });
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <h1 className="h3 mb-4">Usuários</h1>

      {erro && <div className="alert alert-danger">{erro}</div>}

      <form onSubmit={cadastrar} className="row g-2 mb-4">
        <div className="col-md-3">
          <input
            className="form-control"
            placeholder="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="email"
            className="form-control"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="password"
            className="form-control"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2">
          <select className="form-select" value={nivel} onChange={(e) => setNivel(e.target.value)}>
            <option value="colaborador">Colaborador</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-primary w-100">Cadastrar</button>
        </div>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Nível</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id_usuario}>
              <td>{usuario.nome}</td>
              <td>{usuario.email}</td>
              <td>{usuario.nivel_acesso}</td>
              <td>{usuario.status}</td>
              <td>
                <button className="btn btn-sm btn-outline-secondary" onClick={() => trocarStatus(usuario)}>
                  {usuario.status === "ativo" ? "Inativar" : "Ativar"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Usuarios;
