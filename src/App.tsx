import { ChakraProvider } from '@chakra-ui/react';
import { useState } from 'react';
import Login from './components/Login';
import PlanningPoker from './components/PlanningPoker';

function App() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  const handleLogin = (username: string, role: string) => {
    setUser({ username, role });
  };

  return (
    <ChakraProvider>
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <PlanningPoker username={user.username} role={user.role} />
      )}
    </ChakraProvider>
  );
}

export default App;
