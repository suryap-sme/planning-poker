import { useState } from 'react';
import { Box, Button, FormControl, FormLabel, Input, Select, VStack, Heading, useToast } from '@chakra-ui/react';

interface LoginProps {
  onLogin: (username: string, role: string) => void;
}

const Login = ({ onLogin }: LoginProps) => {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('');
  const toast = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !role) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    onLogin(username, role);
  };

  return (
    <Box p={8} maxWidth="400px" mx="auto">
      <VStack spacing={4} as="form" onSubmit={handleSubmit}>
        <Heading>Planning Poker</Heading>
        <FormControl isRequired>
          <FormLabel>Username</FormLabel>
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
          />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Role</FormLabel>
          <Select
            placeholder="Select role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="scrum_master">Scrum Master</option>
            <option value="team_member">Team Member</option>
          </Select>
        </FormControl>
        <Button type="submit" colorScheme="blue" width="full">
          Join Session
        </Button>
      </VStack>
    </Box>
  );
};

export default Login;
