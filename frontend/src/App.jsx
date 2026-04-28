import LogInteractionPage from "./pages/LogInteractionPage";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <LogInteractionPage />
    </>
  );
}

export default App;
