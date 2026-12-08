'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertIcon, Box, Grid, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function loadSummary() {
      try {
        const response = await fetch('/api/admin/summary');
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error(`Dashboard service returned an unexpected response (${response.status}).`);
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load dashboard.');
        setSummary(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }

    loadSummary();
  }, [router]);

  if (loading) {
    return (
      <AppShell>
        <Box py={20} display="flex" justifyContent="center"><Spinner size="lg" /></Box>
      </AppShell>
    );
  }

  if (error || !summary) {
    return (
      <AppShell>
        <Alert status="error"><AlertIcon />{error || 'Unexpected error'}</Alert>
      </AppShell>
    );
  }

  const maxProfession = Math.max(...summary.professionBreakdown.map((item: any) => item.count), 1);
  return (
    <AppShell>
      <Heading as="h1" size="lg" mb={6}>Administration Dashboard</Heading>
      <SimpleGrid columns={{ base: 1, md: 3, lg: 6 }} spacing={4} mb={8}>
        {[
          ['Families', summary.metrics.totalFamilies],
          ['Individuals', summary.metrics.totalIndividuals],
          ['Heads', summary.metrics.totalFamilyHeads],
          ['Areas', summary.metrics.totalAreas],
          ['Professionals', summary.metrics.totalWorkingProfessionals],
          ['Pending', summary.metrics.pendingRegistrations]
        ].map(([label, value]) => (
          <Box key={label} className="stat-box">
            <Text fontSize="sm" color="gray.600">{label}</Text>
            <Heading as="h3" size="lg" mt={2}>{value}</Heading>
          </Box>
        ))}
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', lg: '1.1fr 0.9fr' }} gap={6}>
        <Box className="card-surface" p={5}>
          <Heading size="md" mb={4}>Profession distribution</Heading>
          <Box className="bar-chart">
            {summary.professionBreakdown.map((item: any) => (
              <Box key={item.name} className="bar-item">
                <Box className="bar-fill" style={{ height: `${(item.count / maxProfession) * 100}%` }} />
                <Text fontSize="xs" textAlign="center">{item.name}</Text>
              </Box>
            ))}
          </Box>
        </Box>

        <Box className="card-surface" p={5}>
          <Heading size="md" mb={4}>Area coverage</Heading>
          <Stack spacing={3}>
            {summary.areaBreakdown.map((entry: any) => (
              <Box key={entry.areaName}>
                <Text fontWeight="600">{entry.areaName}</Text>
                <Text fontSize="sm" color="gray.600">{entry.families} families</Text>
              </Box>
            ))}
          </Stack>
        </Box>
      </Grid>
    </AppShell>
  );
}
