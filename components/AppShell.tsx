'use client';

import React from 'react';
import { Box, Button, Flex, HStack, Link as ChakraLink, Spacer, Stack } from '@chakra-ui/react';
import NextLink from 'next/link';

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/families', label: 'Family Directory' },
  { href: '/register', label: 'Register Family' },
  { href: '/profession-directory', label: 'Profession Directory' }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  return (
    <Box minH="100vh" bg="gray.50">
      <Box bg="navy.800" color="white" px={6} py={4}>
        <Flex maxW="1200px" mx="auto" align="center" flexWrap="wrap" rowGap={3}>
          <ChakraLink as={NextLink} href="/dashboard" fontWeight="700" fontSize="xl">
            Family Connect
          </ChakraLink>
          <Spacer />
          <HStack
            spacing={{ base: 3, md: 4 }}
            width={{ base: '100%', md: 'auto' }}
            justify={{ base: 'space-between', md: 'initial' }}
            order={{ base: 1, md: 0 }}
            flexWrap="wrap"
          >
            {navItems.map((item) => (
              <ChakraLink
                as={NextLink}
                key={item.href}
                href={item.href}
                color="gray.100"
                fontSize={{ base: 'sm', md: 'md' }}
                _hover={{ color: 'white' }}
              >
                {item.label}
              </ChakraLink>
            ))}
          </HStack>
          <Button ml={{ base: 0, md: 4 }} colorScheme="teal" size="sm" onClick={handleLogout}>Logout</Button>
        </Flex>
      </Box>
      <Box maxW="1200px" mx="auto" px={4} py={8}>
        {children}
      </Box>
    </Box>
  );
}
