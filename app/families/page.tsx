'use client';

import { useEffect, useState } from 'react';
import { Box, Button, Heading, Link as ChakraLink, SimpleGrid, Spinner, Text } from '@chakra-ui/react';
import NextLink from 'next/link';
import { AppShell } from '@/components/AppShell';

export default function FamiliesPage() {
  const [families, setFamilies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [canViewDetails, setCanViewDetails] = useState(false);

  useEffect(() => {
    async function loadFamilies() {
      try {
        const response = await fetch('/api/families');
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to load families.');
        setFamilies(result.families || []);
        setCanViewDetails(result.canViewDetails === true);
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load families.');
      } finally {
        setLoading(false);
      }
    }
    loadFamilies();
  }, []);

  if (loading) {
    return (
      <AppShell>
        <Spinner />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Heading as="h1" size="lg" mb={6}>Family Directory</Heading>
      {error && <Text color="red.600" mb={4}>{error}</Text>}
      <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={4}>
        {families.map((family) => (
          <Box key={family.id} className="card-surface" p={5}>
            <Text fontSize="xs" color="teal.600">{family.familyCode}</Text>
            <Heading size="md" mt={2}>{family.familyName}</Heading>
            <Text color="gray.700">Family head: {family.headPerson?.fullName || 'Not recorded'}</Text>
            <Text mt={2} color="gray.700">Area: {family.area?.areaName}</Text>
            <Text color="gray.700">People: {family._count?.persons || 0}</Text>
            {canViewDetails ? (
              <Button as={NextLink} href={`/families/${family.id}`} mt={4} colorScheme="teal" variant="outline" size="sm">
                View and edit details
              </Button>
            ) : (
              <Text mt={4} fontSize="sm" color="gray.600">Full details are available to super admins.</Text>
            )}
          </Box>
        ))}
      </SimpleGrid>
      {!loading && !error && families.length === 0 && <Text>No families have been registered yet.</Text>}
    </AppShell>
  );
}
