import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Grid,
  Text,
  VStack,
  HStack,
  Heading,
  useToast,
  Input,
  FormControl,
  FormLabel,
  Badge,
} from '@chakra-ui/react';
import { io, Socket } from 'socket.io-client';

interface PlanningPokerProps {
  username: string;
  role: string;
}

interface User {
  username: string;
  role: string;
}

const STORY_POINTS = ['1', '3', '5', '8', '13', '21'];
const DEFAULT_TIME_LIMIT = 120;

const PlanningPoker = ({ username, role }: PlanningPokerProps) => {
  const [selectedPoint, setSelectedPoint] = useState<string>('');
  const [revealed, setRevealed] = useState(false);
  const [timeLimit, setTimeLimit] = useState(DEFAULT_TIME_LIMIT);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIME_LIMIT);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [allVotes, setAllVotes] = useState<Record<string, string>>({});
  const [customTime, setCustomTime] = useState<string>('2');
  const [users, setUsers] = useState<Record<string, User>>({});
  const [socket, setSocket] = useState<Socket | null>(null);
  const toast = useToast();

  // Socket connection and event listeners
  useEffect(() => {
    const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';
    const newSocket = io(serverUrl);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join', { username, role });
    });

    newSocket.on('updateVotes', (votes: Record<string, string>) => {
      setAllVotes(votes);
    });

    newSocket.on('updateUsers', (updatedUsers: Record<string, User>) => {
      setUsers(updatedUsers);
    });

    newSocket.on('reveal', () => {
      setRevealed(true);
      setIsTimerRunning(false);
    });

    newSocket.on('reset', () => {
      setSelectedPoint('');
      setRevealed(false);
      setTimeLeft(timeLimit);
      setIsTimerRunning(false);
      setAllVotes({});
    });

    newSocket.on('startTimer', ({ duration }: { duration: number }) => {
      const timeLimitSeconds = duration * 60;
      setTimeLimit(timeLimitSeconds);
      setTimeLeft(timeLimitSeconds);
      setIsTimerRunning(true);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [username, role, timeLimit]);

  // Timer countdown
  useEffect(() => {
    if (!isTimerRunning || timeLeft <= 0) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerRunning, timeLeft]);

  // Helper functions
  const capitalizeUsername = (name: string) => {
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const canReveal = () => {
    if (!isTimerRunning) return false;
    if (timeLeft === 0) return true;

    const teamMembers = Object.values(users).filter((user) => user.role === 'team_member');
    if (teamMembers.length === 0) return false;

    const votedMembers = teamMembers.filter((member) => allVotes[member.username]);
    return votedMembers.length === teamMembers.length;
  };

  const getTeamMemberCount = () => {
    return Object.values(users).filter((u) => u.role === 'team_member').length;
  };

  // Event handlers
  const handlePointSelect = (point: string) => {
    if (!isTimerRunning) {
      toast({
        title: 'Session Not Started',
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
    const minutes = parseInt(customTime) || 2;
    socket?.emit('startTimer', { duration: minutes });
  };

  return (
    <Box p={8}>
      <VStack spacing={6}>
        <Heading>Planning Poker Session</Heading>
        <Text fontSize="lg">
          Welcome, <strong>{capitalizeUsername(username)}</strong> ({role.replace('_', ' ')})
        </Text>

        {/* Connected Users */}
        <Box width="100%" maxW="600px" p={4} borderWidth="1px" borderRadius="lg" bg="gray.50">
          <Heading size="sm" mb={3}>
            Connected Users ({Object.keys(users).length})
          </Heading>
          <HStack spacing={2} flexWrap="wrap">
            {Object.values(users).map((user, index) => (
              <Badge
                key={index}
                colorScheme={user.role === 'scrum_master' ? 'purple' : 'blue'}
                fontSize="md"
                px={3}
                py={1}
              >
                {capitalizeUsername(user.username)}{' '}
                {user.role === 'scrum_master' ? '👑' : '👤'}
                {user.role === 'team_member' && allVotes[user.username] && ' ✓'}
              </Badge>
            ))}
          </HStack>
        </Box>

        {/* Timer Display */}
        <Text fontWeight="bold" fontSize="2xl" color={timeLeft < 30 ? 'red.500' : 'black'}>
          ⏱️ Time Remaining: {formatTime(timeLeft)}
        </Text>

        {/* Scrum Master Controls */}
        {role === 'scrum_master' && (
          <VStack spacing={4} width="100%" maxW="500px">
            {!isTimerRunning && !revealed && (
              <FormControl>
                <FormLabel>Session Duration (minutes)</FormLabel>
                <Input
                  type="number"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  min="1"
                  max="60"
                  placeholder="Enter duration in minutes"
                />
              </FormControl>
            )}
            {isTimerRunning && !revealed && (
              <Box p={3} borderWidth="1px" borderRadius="md" width="100%" bg="blue.50">
                <Text fontSize="sm" fontWeight="medium">
                  📊 Voting Progress: {Object.keys(allVotes).length} / {getTeamMemberCount()}{' '}
                  team members voted
                </Text>
              </Box>
            )}
            <HStack spacing={3}>
              <Button
                onClick={handleStartSession}
                colorScheme="green"
                isDisabled={isTimerRunning || revealed}
                size="md"
              >
                🚀 Start Session
              </Button>
              <Button
                onClick={handleReveal}
                colorScheme="blue"
                isDisabled={!canReveal()}
                size="md"
              >
                👁️ Reveal Cards
              </Button>
              <Button onClick={handleReset} colorScheme="red" size="md">
                🔄 Reset Board
              </Button>
            </HStack>
          </VStack>
        )}

        {/* Story Points Selection */}
        <Box width="100%" maxW="600px">
          <Heading size="sm" mb={3}>
            Select Story Points
          </Heading>
          <Grid templateColumns="repeat(3, 1fr)" gap={4}>
            {STORY_POINTS.map((point) => (
              <Button
                key={point}
                onClick={() => handlePointSelect(point)}
                colorScheme={selectedPoint === point ? 'blue' : 'gray'}
                isDisabled={role === 'scrum_master' || !isTimerRunning || revealed}
                size="lg"
                fontSize="2xl"
                height="80px"
              >
                {point}
              </Button>
            ))}
          </Grid>
        </Box>

        {/* Results Display */}
        {revealed && (
          <Box width="100%" maxW="600px" p={4} borderWidth="2px" borderRadius="lg" bg="green.50">
            <Heading size="md" mb={4} color="green.700">
              📋 Voting Results
            </Heading>
            <Grid templateColumns="repeat(2, 1fr)" gap={4}>
              {Object.entries(allVotes).map(([voter, vote]) => (
                <Box key={voter} p={3} bg="white" borderRadius="md" borderWidth="1px">
                  <Text fontSize="lg">
                    <strong>{capitalizeUsername(voter)}:</strong>{' '}
                    <Badge colorScheme="green" fontSize="lg" ml={2}>
                      {vote}
                    </Badge>
                  </Text>
                </Box>
              ))}
            </Grid>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

export default PlanningPoker;
