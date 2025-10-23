import "./index.css";
import Form from "./Form";
function App() {
  return (
    <div className="fundo-pagina flex flex-col justify-center items-center w-[100%] ">
      <div className="w-[90%] border-2 border-black/10 rounded-xl p-5 m-5">
        <Form />
      </div>
    </div>
  );
}

export default App;
