import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const produtosPadrao = [
  {
    id: 1,
    nome: "Café Expresso",
    preco: 4.5,
    imagem: "https://cdn-icons-png.flaticon.com/512/924/924514.png",
  },
  {
    id: 2,
    nome: "Cappuccino",
    preco: 6.0,
    imagem: "https://cdn-icons-png.flaticon.com/512/590/590836.png",
  },
  {
    id: 3,
    nome: "Pão de Queijo",
    preco: 3.0,
    imagem: "https://cdn-icons-png.flaticon.com/512/706/706164.png",
  },
];

export default function AdicionarProduto({ onAdicionar }) {
  const [aberto, setAberto] = useState(false);

  const handleAdd = (produto) => {
    onAdicionar(produto);
    setAberto(false);
  };

  return (
    <div>
      {/* Botão principal */}
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="bg-indigo-600 text-white px-4 py-2 rounded-xl shadow-md hover:bg-indigo-500 transition"
      >
        + Adicionar Produto
      </button>

      {/* Modal */}
      <AnimatePresence>
        {aberto && (
          <motion.div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-zinc-900 text-white rounded-2xl p-6 w-[90%] max-w-md relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <button
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
                onClick={() => setAberto(false)}
              >
                <X size={22} />
              </button>

              <h2 className="text-xl font-semibold mb-4 text-center">
                Escolha um produto
              </h2>

              <div className="grid grid-cols-1 gap-4">
                {produtosPadrao.map((produto) => (
                  <div
                    key={produto.id}
                    className="bg-zinc-800 rounded-xl p-3 h-20 flex flex-row justify-around items-center shadow hover:scale-[1.03] transition"
                  >
                    <img
                      src={produto.imagem}
                      alt={produto.nome}
                      className="w-16 h-16 mb-2"
                    />
                    <p className="font-medium">{produto.nome}</p>
                    <p className="text-sm text-gray-400">
                      R$ {produto.preco.toFixed(2)}
                    </p>
                    <button
                      onClick={() => handleAdd(produto)}
                      className="mt-2 bg-indigo-600 px-3 py-1 rounded-lg text-sm hover:bg-indigo-500 transition"
                    >
                      Adicionar
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
