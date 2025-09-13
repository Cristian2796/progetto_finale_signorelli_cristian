import SessionProvider from "./context/SessionProvider";
import { Routing } from "./routes/Routing";
import FavoritesProvider from "./context/FavoritesProvider";

function App() {

  return (
    <>
    <div className="App bg-gray-900 h-screen w-screen">
      <SessionProvider>
        <FavoritesProvider>
          <Routing />
        </FavoritesProvider>
      </SessionProvider>
    </div>
    </>
  )
}

export default App
