import { useEffect, useState } from "react";
import { requisicao } from "../services/api";
import { pegarUsuario } from "../services/sessao";

function formatarData(data) {
  if (!data) return "";
  const [ano, mes, dia] = data.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

function Projetos() {
  const [projetos, setProjetos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [status, setStatus] = useState("");
  const [erro, setErro] = useState("");
  const [atualizar, setAtualizar] = useState(0);

  const [modelos, setModelos] = useState([]);
  const [nome, setNome] = useState("");
  const [clienteId, setClienteId] = useState("");
  const [modeloId, setModeloId] = useState("");
  const [dataComeco, setDataComeco] = useState("");
  const [dataFinal, setDataFinal] = useState("");

  const ehAdmin = pegarUsuario()?.nivel_acesso === "administrador";

  useEffect(() => {
    const caminho = status ? `/projetos?status=${status}` : "/projetos";

    requisicao(caminho)
      .then((resposta) => setProjetos(resposta.dados))
      .catch((e) => setErro(e.message));
  }, [status, atualizar]);

  useEffect(() => {
    requisicao("/clientes")
      .then((resposta) => setClientes(resposta.dados))
      .catch((e) => setErro(e.message));

    if (ehAdmin) {
      requisicao("/modelos-lancamento")
        .then((resposta) => setModelos(resposta))
        .catch((e) => setErro(e.message));
    }
  }, [ehAdmin]);

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");

    try {
      await requisicao("/projetos", "POST", {
        nome,
        cliente_id: Number(clienteId),
        modelo_lancamento_id: Number(modeloId),
        data_comeco: dataComeco,
        data_final: dataFinal,
      });
      setNome("");
      setClienteId("");
      setModeloId("");
      setDataComeco("");
      setDataFinal("");
      setAtualizar(atualizar + 1);
    } catch (e) {
      setErro(e.message);
    }
  }

  function nomeDoCliente(id) {
    const cliente = clientes.find((c) => c.id_cliente === id);
    return cliente ? cliente.nome : "-";
  }

  return (
    <div>
      <h1 className="h3 mb-4">Projetos</h1>

      {erro && <div className="alert alert-danger">{erro}</div>}

      {ehAdmin && (
        <form onSubmit={cadastrar} className="row g-2 mb-4">
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Nome do projeto"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={clienteId} onChange={(e) => setClienteId(e.target.value)} required>
              <option value="">Cliente</option>
              {clientes
                .filter((c) => c.status === "ativa")
                .map((c) => (
                  <option key={c.id_cliente} value={c.id_cliente}>{c.nome}</option>
                ))}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={modeloId} onChange={(e) => setModeloId(e.target.value)} required>
              <option value="">Modelo</option>
              {modelos
                .filter((m) => m.status === "ativo")
                .map((m) => (
                  <option key={m.id_modelo_lancamento} value={m.id_modelo_lancamento}>{m.nome}</option>
                ))}
            </select>
          </div>
          <div className="col-md-2">
            <input
              type="date"
              className="form-control"
              value={dataComeco}
              onChange={(e) => setDataComeco(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              type="date"
              className="form-control"
              value={dataFinal}
              onChange={(e) => setDataFinal(e.target.value)}
              required
            />
          </div>
          <div className="col-md-1">
            <button type="submit" className="btn btn-primary w-100">Criar</button>
          </div>
        </form>
      )}

      <select
        className="form-select mb-3"
        style={{ maxWidth: 250 }}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value="">Todos os status</option>
        <option value="andamento">Em andamento</option>
        <option value="concluido">Concluído</option>
        <option value="cancelado">Cancelado</option>
      </select>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Cliente</th>
            <th>Início</th>
            <th>Fim</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {projetos.map((projeto) => (
            <tr key={projeto.id_projeto}>
              <td>{projeto.nome}</td>
              <td>{nomeDoCliente(projeto.cliente_id)}</td>
              <td>{formatarData(projeto.data_comeco)}</td>
              <td>{formatarData(projeto.data_final)}</td>
              <td>{projeto.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {projetos.length === 0 && <p>Nenhum projeto encontrado.</p>}
    </div>
  );
}

export default Projetos;
