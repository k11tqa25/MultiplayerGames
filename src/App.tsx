import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './features/portal/Home';
import CreateRoom from './features/portal/CreateRoom';
import JoinRoom from './features/portal/JoinRoom';
import Lobby from './features/lobby/Lobby';
import GameRouter from './features/game/GameRouter';
import RoomLayout from './features/room/RoomLayout';

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center p-4">
                {/* Background effects */}
                <div className="fixed inset-0 -z-10 h-full w-full bg-background [background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)]"></div>

                <div className="w-full max-w-4xl">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/create" element={<CreateRoom />} />
                        <Route path="/join" element={<JoinRoom />} />
                        <Route path="/room/:code" element={<RoomLayout />}>
                            <Route index element={<Lobby />} />
                            <Route path="game" element={<GameRouter />} />
                        </Route>
                    </Routes>
                </div>
            </div>
        </BrowserRouter>
    );
}

export default App;
