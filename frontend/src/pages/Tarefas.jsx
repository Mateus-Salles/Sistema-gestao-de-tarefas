import { useEffect, useState } from "react";
import { requisicao } from "../services/api";

const STATUS = {
  a_fazer: "A fazer",
  em_andamento: "Em andamento",
  em_revisao: "Em revisão",
  concluido: "Concluído",
};

function formatarData(data) {
  if (!data) return "-";
  const [ano, mes, dia] = data.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

function Tarefas() {
  const [tarefas, setTarefas] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [divisao, setDivisao] = useState("produto");
  const [vencimento, setVencimento] = useState("");
  const [erro, setErro] = useState("");
  const [atualizar, setAtualizar] = useState(0);

  useEffect(() => {
    requisicao("/tarefas")
      .then((resposta) => setTarefas(resposta.dados))
      .catch((e) => setErro(e.message));
  }, [atualizar]);

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");

    try {
      await requisicao("/tarefas", "POST", {
        titulo,
        divisao,
        vencimento: vencimento || null,
      });
      setTitulo("");
      setVencimento("");
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function mudarStatus(tarefa, novoStatus) {
    try {
      await requisicao(`/tarefas/${tarefa.id_tarefa}/status`, "PATCH", { kanban_status: novoStatus });
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <h1 className="h3 mb-4">Tarefas</h1>

      {erro && <div className="alert alert-danger">{erro}</div>}

      <form onSubmit={cadastrar} className="row g-2 mb-4">
        <div className="col-md-5">
          <input
            className="form-control"
            placeholder="Título da tarefa"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={divisao} onChange={(e) => setDivisao(e.target.value)}>
            <option value="produto">Produto</option>
            <option value="conteudo">Conteúdo</option>
            <option value="trafego">Tráfego</option>
            <option value="disparos">Disparos</option>
          </select>
        </div>
        <div className="col-md-2">
          <input
            type="date"
            className="form-control"
            value={vencimento}
            onChange={(e) => setVencimento(e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-primary w-100">Criar</button>
        </div>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Título</th>
            <th>Divisão</th>
            <th>Vencimento</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {tarefas.map((tarefa) => (
            <tr key={tarefa.id_tarefa} className={tarefa.atrasada ? "table-danger" : ""}>
              <td>{tarefa.titulo}</td>
              <td>{tarefa.divisao}</td>
              <td>{formatarData(tarefa.vencimento)}</td>
              <td>
                <select
                  className="form-select form-select-sm"
                  value={tarefa.kanban_status}
                  onChange={(e) => mudarStatus(tarefa, e.target.value)}
                >
                  {Object.entries(STATUS).map(([valor, texto]) => (
                    <option key={valor} value={valor}>{texto}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {tarefas.length === 0 && <p>Nenhuma tarefa encontrada.</p>}
    </div>
  );
}

export default Tarefas;
