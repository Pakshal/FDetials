'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertIcon, Box, Button, Divider, FormControl, FormLabel, Grid, Heading, Input, Select, SimpleGrid, Stack, Text, Textarea, useToast } from '@chakra-ui/react';
import { AppShell } from '@/components/AppShell';

export default function RegisterFamilyPage() {
  const [areas, setAreas] = useState<any[]>([]);
  const [familyName, setFamilyName] = useState('');
  const [areaId, setAreaId] = useState('');
  const [head, setHead] = useState({
    fullName: '',
    phone: '',
    email: '',
    gender: '',
    occupationStatus: '',
    companyName: '',
    residence: ''
  });
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    async function loadAreas() {
      const response = await fetch('/api/areas');
      const result = await response.json();
      if (result.areas?.length) {
        setAreas(result.areas);
        setAreaId(String(result.areas[0].id));
      }
    }
    loadAreas();
  }, []);

  const updateHead = (key: string, value: string) => setHead((current) => ({ ...current, [key]: value }));
  const updateMember = (index: number, key: string, value: string) => {
    setMembers((current) => current.map((member, idx) => (idx === index ? { ...member, [key]: value } : member)));
  };

  const addMember = () => {
    setMembers((current) => [...current, { fullName: '', relationshipToHead: 'Son', gender: '', occupationStatus: '', phone: '' }]);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/families', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ familyName, areaId: Number(areaId), head, members })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save family.');
      toast({ status: 'success', title: 'Family registered', description: `Reference ${result.family.familyCode}` });
      window.location.href = '/families';
    } catch (error: any) {
      toast({ status: 'error', title: 'Submission failed', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <Heading as="h1" size="lg" mb={4}>Family Registration</Heading>
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        <Box className="card-surface" p={5}>
          <Heading size="md" mb={4}>Family head details</Heading>
          <Stack spacing={4}>
            <FormControl>
              <FormLabel>Family name</FormLabel>
              <Input value={familyName} onChange={(e) => setFamilyName(e.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Area</FormLabel>
              <Select value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>{area.areaName} ({area.city})</option>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel>Head full name</FormLabel>
              <Input value={head.fullName} onChange={(e) => updateHead('fullName', e.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Mobile number</FormLabel>
              <Input value={head.phone} onChange={(e) => updateHead('phone', e.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Email</FormLabel>
              <Input value={head.email} onChange={(e) => updateHead('email', e.target.value)} />
            </FormControl>
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
              <FormControl>
                <FormLabel>Gender</FormLabel>
                <Select value={head.gender} onChange={(e) => updateHead('gender', e.target.value)}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Occupation</FormLabel>
                <Input value={head.occupationStatus} onChange={(e) => updateHead('occupationStatus', e.target.value)} />
              </FormControl>
            </Grid>
            <FormControl>
              <FormLabel>Company / business</FormLabel>
              <Input value={head.companyName} onChange={(e) => updateHead('companyName', e.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Residential address</FormLabel>
              <Textarea value={head.residence} onChange={(e) => updateHead('residence', e.target.value)} />
            </FormControl>
          </Stack>
        </Box>

        <Box className="card-surface" p={5}>
          <Heading size="md" mb={4}>Family members</Heading>
          <Stack spacing={4}>
            {members.map((member, index) => (
              <Box key={index} borderWidth={1} p={4} borderRadius="lg">
                <Stack spacing={3}>
                  <FormControl>
                    <FormLabel>Member name</FormLabel>
                    <Input value={member.fullName || ''} onChange={(e) => updateMember(index, 'fullName', e.target.value)} />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Relationship to head</FormLabel>
                    <Select value={member.relationshipToHead || 'Son'} onChange={(e) => updateMember(index, 'relationshipToHead', e.target.value)}>
                      <option value="Spouse">Spouse</option>
                      <option value="Son">Son</option>
                      <option value="Daughter">Daughter</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                    </Select>
                  </FormControl>
                  <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
                    <FormControl>
                      <FormLabel>Gender</FormLabel>
                      <Input value={member.gender || ''} onChange={(e) => updateMember(index, 'gender', e.target.value)} />
                    </FormControl>
                    <FormControl>
                      <FormLabel>Occupation</FormLabel>
                      <Input value={member.occupationStatus || ''} onChange={(e) => updateMember(index, 'occupationStatus', e.target.value)} />
                    </FormControl>
                  </Grid>
                  <FormControl>
                    <FormLabel>Mobile number</FormLabel>
                    <Input value={member.phone || ''} onChange={(e) => updateMember(index, 'phone', e.target.value)} />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Email</FormLabel>
                    <Input type="email" value={member.email || ''} onChange={(e) => updateMember(index, 'email', e.target.value)} />
                  </FormControl>
                </Stack>
              </Box>
            ))}
            <Button variant="outline" onClick={addMember}>Add family member</Button>
            <Divider />
            <Button colorScheme="teal" onClick={handleSubmit} isLoading={loading}>Save family</Button>
          </Stack>
        </Box>
      </SimpleGrid>
    </AppShell>
  );
}
