import { useState, useEffect } from 'react';
import { Box, Button, Grid, Text, VStack, HStack, Heading, useToast } from '@chakra-ui/react';
import { io, Socket } from 'socket.io-client';

interface PlanningPokerProps {
  username: string;
  role: string;
}

const STORY_POINTS = ['1', '2', '3', '5', '8', '13', '21', '?'];
const TIME_LIMIT = 120; // 2 minutes in seconds

const PlanningPoker = ({ username, role }: PlanningPokerProps) => {
  const [selectedPoint, setSelectedPoint] = useState<string>('');
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [allVotes, setAllVotes] = useState<Record<string, string>>({});
  const toast = useToast();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_SERVER_URL);
    setSocket(newSocket);

    newSocket.emit('join', { username, role });

    newSocket.on('updateVotes', (votes: Record<string, string>) => {
      setAllVotes(votes);
    });

    newSocket.on('reveal', () => {
      setRevealed(true);
    });

    newSocket.on('reset', () => {
      setSelectedPoint('');
      setRevealed(false);
      setTimeLeft(TIME_LIMIT);
      setIsTimerRunning(false);
      setAllVotes({});
    });

    newSocket.on('startTimer', () => {
      setIsTimerRunning(true);
      setTimeLeft(TIME_LIMIT);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [username, role]);

  useEffect(() => {
    let timer: number;
    if (isTimerRunning && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, timeLeft]);

  const handlePointSelect = (point: string) => {
    if (!isTimerRunning) {
      toast({
        title: 'Warning',
        description: 'Please wait for the Scrum Master to start the session',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    setSelectedPoint(point);
    socket?.emit('vote', { username, point });
  };

  const handleReveal = () => {
    socket?.emit('reveal');
  };

  const handleReset = () => {
    socket?.emit('reset');
  };

  const handleStartSession = () => {
    socket?.emit('startTimer');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Box p={8}>
      <VStack spacing={6}>
        <Heading>Planning Poker Session</Heading>
        <Text>Welcome, {username} ({role})</Text>
        <Text>Time Remaining: {formatTime(timeLeft)}</Text>
        
        {role === 'scrum_master' && (
          <HStack>
            <Button onClick={handleStartSession} colorScheme="green">
              Start Session
            </Button>
            <Button onClick={handleReveal} colorScheme="blue" isDisabled={!isTimerRunning}>
              Reveal Cards
            </Button>
            <Button onClick={handleReset} colorScheme="red">
              Reset Board
            </Button>
          </HStack>
        )}

        <Grid templateColumns="repeat(4, 1fr)" gap={4}>
          {STORY_POINTS.map((point) => (
            <Button
              key={point}
              onClick={() => handlePointSelect(point)}
              colorScheme={selectedPoint === point ? 'blue' : 'gray'}
              isDisabled={role === 'scrum_master' || !isTimerRunning}
            >
              {point}
            </Button>
          ))}
        </Grid>

        {revealed && (
          <Box>
            <Heading size="md" mb={4}>Results:</Heading>
            <Grid templateColumns="repeat(2, 1fr)" gap={4}>
              {Object.entries(allVotes).map(([voter, vote]) => (
                <Text key={voter}>
                  {voter}: {vote}
                </Text>
              ))}
            </Grid>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

export default PlanningPoker;
