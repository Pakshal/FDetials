'use client';

import { useEffect, useState } from 'react';
import { Box, Heading, Input, SimpleGrid, Spinner, Text } from '@chakra-ui/react';
import { AppShell } from '@/components/AppShell';

export default function ProfessionDirectoryPage() {
  const [profession, setProfession] = useState('Doctor');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchProfessionSearch() {
      setLoading(true);
      const response = await fetch(`/api/search?profession=${encodeURIComponent(profession)}`);
      const result = await response.json();
      setResults(result.results || []);
      setLoading(false);
    }
    fetchProfessionSearch();
  }, [profession]);

  return (
    <AppShell>
      <Heading as="h1" size="lg" mb={4}>Profession Directory</Heading>
      <Box className="card-surface" p={5} mb={6}>
        <Input value={profession} onChange={(e) => setProfession(e.target.value)} placeholder="Search profession" />
      </Box>
      {loading ? <Spinner /> : (
        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={4}>
          {results.map((result) => (
            <Box key={result.id} className="card-surface" p={5}>
              <Heading size="sm">{result.personName}</Heading>
              <Text mt={2}>{result.profession}</Text>
              <Text color="gray.600">Area: {result.area}</Text>
              <Text color="gray.600">Family: {result.familyCode}</Text>
            </Box>
          ))}
        </SimpleGrid>
      )}
    </AppShell>
  );
}
