import { useEffect, useState } from "react";
import { requisicao } from "../services/api";
import { pegarUsuario } from "../services/sessao";

function Dashboard() {
  const [minhasTarefas, setMinhasTarefas] = useState([]);
  const [atrasadas, setAtrasadas] = useState([]);
  const [erro, setErro] = useState("");

  const usuario = pegarUsuario();

  useEffect(() => {
    requisicao("/usuarios/me/kanban")
      .then((resposta) => setMinhasTarefas(resposta))
      .catch((e) => setErro(e.message));

    requisicao("/tarefas/atrasadas")
      .then((resposta) => setAtrasadas(resposta))
      .catch((e) => setErro(e.message));
  }, []);

  function contar(status) {
    return minhasTarefas.filter((tarefa) => tarefa.kanban_status === status).length;
  }

  return (
    <div>
      <h1 className="h3 mb-4">Olá, {usuario?.nome}</h1>

      {erro && <div className="alert alert-danger">{erro}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card text-center p-3">
            <h2>{contar("a_fazer")}</h2>
            <span>A fazer</span>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center p-3">
            <h2>{contar("em_andamento")}</h2>
            <span>Em andamento</span>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center p-3">
            <h2>{contar("em_revisao")}</h2>
            <span>Em revisão</span>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center p-3">
            <h2>{contar("concluido")}</h2>
            <span>Concluído</span>
          </div>
        </div>
      </div>

      <h2 className="h5">Tarefas atrasadas</h2>

      {atrasadas.length === 0 ? (
        <p>Nenhuma tarefa atrasada.</p>
      ) : (
        <ul className="list-group">
          {atrasadas.map((tarefa) => (
            <li key={tarefa.id_tarefa} className="list-group-item list-group-item-danger">
              {tarefa.titulo}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dashboard;
