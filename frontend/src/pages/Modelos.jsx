import { useEffect, useState } from "react";
import { requisicao } from "../services/api";

function Modelos() {
  const [modelos, setModelos] = useState([]);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [atualizar, setAtualizar] = useState(0);

  useEffect(() => {
    requisicao("/modelos-lancamento")
      .then((resposta) => setModelos(resposta))
      .catch((e) => setErro(e.message));
  }, [atualizar]);

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");

    try {
      await requisicao("/modelos-lancamento", "POST", { nome });
      setNome("");
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function retirar(modelo) {
    if (!confirm(`Retirar o modelo "${modelo.nome}" do catálogo?`)) return;

    try {
      await requisicao(`/modelos-lancamento/${modelo.id_modelo_lancamento}`, "DELETE");
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <h1 className="h3 mb-4">Modelos de lançamento</h1>

      {erro && <div className="alert alert-danger">{erro}</div>}

      <form onSubmit={cadastrar} className="row g-2 mb-4">
        <div className="col-md-10">
          <input
            className="form-control"
            placeholder="Nome do modelo"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-primary w-100">Cadastrar</button>
        </div>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {modelos.map((modelo) => (
            <tr key={modelo.id_modelo_lancamento}>
              <td>{modelo.nome}</td>
              <td>{modelo.status}</td>
              <td>
                {modelo.status === "ativo" && (
                  <button className="btn btn-sm btn-outline-danger" onClick={() => retirar(modelo)}>
                    Retirar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modelos.length === 0 && <p>Nenhum modelo encontrado.</p>}
    </div>
  );
}

export default Modelos;
