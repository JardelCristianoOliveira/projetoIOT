import "./index.css";
import { useEffect, useState } from "react";
import AdicionarProduto from "./AdicionaProduto";

function Form() {
  const [itensPedido, setItensPedido] = useState([]);
  const [quantidadePedido, setQuantidadePedido] = useState([]);
  const [total, setTotal] = useState(0);
  const [bluetoothDevice, setBluetoothDevice] = useState(null);
  const [characteristic, setCharacteristic] = useState(null);

  // ==========================
  // 🔢 Atualiza o valor total
  // ==========================
  useEffect(() => {
    let valor = 0;
    itensPedido.forEach((pedido, index) => {
      valor += pedido.preco * quantidadePedido[index];
    });
    setTotal(valor);
  }, [itensPedido, quantidadePedido]);

  // ==========================
  // ➕ Adicionar produto
  // ==========================
  const adicionarProduto = (produto) => {
    setItensPedido((prev) => [...prev, produto]);
    setQuantidadePedido((prev) => [...prev, 1]);
  };

  // ==========================
  // ❌ Remover produto
  // ==========================
  const removeProduto = (produto) => {
    const novaLista = itensPedido.filter((_e, i) => i !== produto);
    setItensPedido(novaLista);
    setQuantidadePedido(quantidadePedido.filter((_e, i) => i !== produto));
  };

  // ==========================
  // 🔄 Alterar quantidade
  // ==========================
  const alterarQuantidade = (index, novoValor) => {
    const quantidades = [...quantidadePedido];
    if (novoValor > 0) quantidades[index] = novoValor;
    setQuantidadePedido(quantidades);
  };

  // ==========================
  // 🖨️ Conectar Bluetooth
  // ==========================
  const conectarBluetooth = async () => {
    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ["000018f0-0000-1000-8000-00805f9b34fb"], // UUID típico de impressora BLE
      });

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService("000018f0-0000-1000-8000-00805f9b34fb");
      const charac = await service.getCharacteristic("00002af1-0000-1000-8000-00805f9b34fb");

      setBluetoothDevice(device);
      setCharacteristic(charac);

      console.log("✅ Conectado à impressora:", device.name);
      alert("Impressora conectada com sucesso!");
    } catch (error) {
      console.error("❌ Erro ao conectar Bluetooth:", error);
      alert("Erro ao conectar Bluetooth. Verifique permissões e tente novamente.");
    }
  };

  // ==========================
  // 🧾 Enviar pedido
  // ==========================
  const enviarPedido = async () => {
    const pedidos = itensPedido.map((pedido, index) => ({
      nome: pedido.nome,
      preco: pedido.preco,
      quantidade: quantidadePedido[index],
    }));

    const mensagemJson = {
      pedido_id: Date.now(), // ID único com timestamp
      mesa: parseInt(document.getElementById("numeroMesa").value),
      cliente: document.getElementById("nomeCliente").value,
      comentario: document.getElementById("comentario").value,
      itens: pedidos,
      total: total,
    };

    console.log("📦 Pedido gerado:", mensagemJson);

    // 1️⃣ Enviar ao backend
    try {
      const response = await fetch("http://localhost:3001/pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mensagemJson),
      });
      const data = await response.json();
      console.log("📨 Resposta backend:", data);
    } catch (err) {
      console.error("❌ Erro ao enviar pedido ao backend:", err);
    }

    // 2️⃣ Imprimir via Bluetooth
    if (characteristic) {
      try {
        const texto = gerarTextoPedido(mensagemJson);
        const encoder = new TextEncoder();
        await characteristic.writeValue(encoder.encode(texto));
        console.log("🖨️ Pedido enviado à impressora Bluetooth!");
        alert("Pedido impresso com sucesso!");
      } catch (error) {
        console.error("❌ Erro ao imprimir:", error);
        alert("Erro ao imprimir o pedido.");
      }
    } else {
      alert("Conecte uma impressora Bluetooth antes de enviar o pedido!");
    }
  };

  // ==========================
  // 🧾 Formatar texto pra imprimir
  // ==========================
  const gerarTextoPedido = (pedido) => {
    let texto = `*** PEDIDO #${pedido.pedido_id} ***\n`;
    texto += `MESA: ${pedido.mesa}\nCLIENTE: ${pedido.cliente}\n\n`;

    pedido.itens.forEach((item) => {
      texto += `${item.quantidade}x ${item.nome} - R$${item.preco.toFixed(2)}\n`;
    });

    texto += `\nTOTAL: R$${pedido.total.toFixed(2)}\n`;
    texto += `\nOBS: ${pedido.comentario || "Nenhuma"}\n`;
    texto += `\n----------------------\nObrigado!\n\n`;
    return texto;
  };

  // ==========================
  // 🧩 JSX
  // ==========================
  return (
    <div className="w-[100%] rounded-xl">
      <div className="w-full flex justify-center flex-col items-center">
        <h1 className="w-full p-3 font-mono font-medium text-2xl">
          Crie um novo pedido:
        </h1>

        <div className="w-[100%] flex flex-col border-2 rounded-xl p-5 border-black/10">
          {/* Informações básicas */}
          <div className="w-full flex gap-10">
            <div className="container-informacoes">
              <label htmlFor="numeroMesa">Nº da mesa</label>
              <input
                type="text"
                id="numeroMesa"
                className="formulario"
                placeholder="Ex: 203"
              />
            </div>
            <div className="container-informacoes">
              <label htmlFor="nomeCliente">Nome do cliente</label>
              <input
                type="text"
                id="nomeCliente"
                className="formulario"
                placeholder="Ex: Jardel Cristiano Oliveira"
              />
            </div>
          </div>

          {/* Itens do pedido */}
          <label className="mt-4 mb-1">Pedido</label>

          <div className="w-full rounded-xl p-4 border-2 border-black/10">
            <div className="w-full flex justify-end mb-4">
              <AdicionarProduto onAdicionar={adicionarProduto} />
            </div>

            <div className="w-full flex flex-col">
              {itensPedido.length === 0 ? (
                <p className="text-gray-400 text-sm">
                  Nenhum produto adicionado ainda.
                </p>
              ) : (
                itensPedido.map((item, index) => (
                  <div
                    key={index}
                    className="flex min-w-0 items-center bg-blue-100 border-2 border-blue-200 p-2 rounded-lg mb-2"
                  >
                    <span className="flex-2">{item.nome}</span>
                    <span className="flex-2">R$ {item.preco.toFixed(2)}</span>
                    <div className="flex flex-2 text-xl font-bold flex-row justify-around">
                      <button
                        onClick={() => alterarQuantidade(index, quantidadePedido[index] - 1)}
                        className="flex-1 cursor-pointer text-center"
                      >
                        -
                      </button>
                      <p className="flex-1 font-medium text-center text-lg">
                        {quantidadePedido[index]}
                      </p>
                      <button
                        onClick={() => alterarQuantidade(index, quantidadePedido[index] + 1)}
                        className="flex-1 cursor-pointer text-center"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeProduto(index)}
                      className=" flex items-center justify-end flex-1 "
                    >
                      <img
                        src="./assets/recycle-bin.png"
                        alt="Remover"
                        className="h-6 cursor-pointer"
                      />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Comentário e total */}
            <textarea
              id="comentario"
              className="border-1 w-[50%] border-black/20 rounded p-1 resize-none text-md mt-2"
              placeholder="Observações..."
            ></textarea>

            {itensPedido.length > 0 && (
              <h1 className="border-t-1 mt-3 border-black/20 p-2 font-medium">
                Valor total do pedido: R$
                {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </h1>
            )}
          </div>

          {/* Botões */}
          <div className="flex gap-4 mt-4">
            <button
              onClick={conectarBluetooth}
              className="bg-green-600 text-white p-3 rounded-xl hover:bg-green-500"
            >
              Conectar Impressora
            </button>

            <button
              type="submit"
              className="bg-indigo-600 p-3 rounded-xl text-white cursor-pointer hover:bg-indigo-500"
              onClick={enviarPedido}
            >
              Enviar Pedido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Form;
