'use client';

import { useState } from 'react';
import { Box, Button, Card, CardBody, FormControl, FormLabel, Heading, Input, Stack, Text, useToast } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [login, setLogin] = useState('admin@familyconnect.local');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password })
      });
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error(`Login service returned an unexpected response (${response.status}). Please try again.`);
      }
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error || 'Login failed');
      toast({ status: 'success', title: 'Signed in', description: 'Welcome to Family Connect.' });
      router.push('/dashboard');
    } catch (error: unknown) {
      toast({
        status: 'error',
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box minH="100vh" bg="gray.50" display="flex" alignItems="center" justifyContent="center" p={4}>
      <Card maxW="480px" w="full" borderRadius="24px" boxShadow="xl">
        <CardBody p={8}>
          <Heading mb={2} size="lg">Family Connect</Heading>
          <Text mb={6} color="gray.600">Community family directory</Text>
          <Stack spacing={4}>
            <FormControl>
              <FormLabel>Email or mobile</FormLabel>
              <Input value={login} onChange={(e) => setLogin(e.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Password</FormLabel>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </FormControl>
            <Button isLoading={loading} colorScheme="teal" size="lg" onClick={handleSubmit}>Login</Button>
            <Text fontSize="sm" color="gray.500">Demo login: admin@familyconnect.local / Admin@123</Text>
          </Stack>
        </CardBody>
      </Card>
    </Box>
  );
}
