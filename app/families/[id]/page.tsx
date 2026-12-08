'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormLabel,
  Grid,
  Heading,
  Input,
  Select,
  SimpleGrid,
  Stack,
  Text,
  useToast
} from '@chakra-ui/react';
import { AppShell } from '@/components/AppShell';

type PersonRecord = {
  id?: number;
  fullName: string;
  relationshipToHead: string;
  gender: string | null;
  phone: string | null;
  email: string | null;
  occupationStatus: string | null;
  companyName: string | null;
  sameResidentialAddress: boolean | null;
};

type FamilyRecord = {
  id: number;
  familyCode: string;
  familyName: string;
  address: string;
  areaId: number;
  registrationStatus: string;
  area: { areaName: string; city: string; state: string };
  headPerson: PersonRecord | null;
  persons: PersonRecord[];
};

type AreaRecord = { id: number; areaName: string; city: string; state: string };

export default function FamilyDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [family, setFamily] = useState<FamilyRecord | null>(null);
  const [areas, setAreas] = useState<AreaRecord[]>([]);
  const [canEdit, setCanEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadFamily = useCallback(async () => {
    try {
      const [familyResponse, areasResponse] = await Promise.all([
        fetch(`/api/families/${params.id}`),
        fetch('/api/areas')
      ]);
      const familyResult = await familyResponse.json();
      const areasResult = await areasResponse.json();
      if (!familyResponse.ok) throw new Error(familyResult.error || 'Unable to load family details.');
      if (!areasResponse.ok) throw new Error(areasResult.error || 'Unable to load areas.');
      setFamily(familyResult.family);
      setCanEdit(familyResult.canEdit === true);
      setAreas(areasResult.areas || []);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load family details.');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadFamily();
  }, [loadFamily]);

  const updateHead = (field: keyof PersonRecord, value: string | boolean) => {
    setFamily((current) => current && current.headPerson
      ? { ...current, headPerson: { ...current.headPerson, [field]: value } }
      : current);
  };

  const updateMember = (index: number, field: keyof PersonRecord, value: string | boolean) => {
    setFamily((current) => {
      if (!current) return current;
      const currentMembers = current.persons.filter((person) => person.id !== current.headPerson?.id);
      const target = currentMembers[index];
      return target
        ? { ...current, persons: current.persons.map((person) => person === target ? { ...person, [field]: value } : person) }
        : current;
    });
  };

  const members = family?.persons.filter((person) => person.id !== family.headPerson?.id) ?? [];

  const saveChanges = async () => {
    if (!family?.headPerson) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/families/${family.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyName: family.familyName,
          areaId: family.areaId,
          address: family.address,
          head: { ...family.headPerson, relationshipToHead: 'Head' },
          members
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save family details.');
      setFamily(result.family);
      toast({ status: 'success', title: 'Family details saved.' });
    } catch (saveError: unknown) {
      toast({
        status: 'error',
        title: 'Unable to save changes',
        description: saveError instanceof Error ? saveError.message : 'An unexpected error occurred.'
      });
    } finally {
      setSaving(false);
    }
  };

  const addMember = () => {
    setFamily((current) => current
      ? {
          ...current,
          persons: [...current.persons, {
            fullName: '',
            relationshipToHead: 'Son',
            gender: '',
            phone: '',
            email: '',
            occupationStatus: '',
            companyName: '',
            sameResidentialAddress: true
          }]
        }
      : current);
  };

  const removeMember = (target: PersonRecord) => {
    setFamily((current) => current
      ? { ...current, persons: current.persons.filter((person) => person !== target) }
      : current);
  };

  const renderPersonFields = (person: PersonRecord, onChange: (field: keyof PersonRecord, value: string | boolean) => void, isHead = false) => (
    <Stack spacing={3}>
      <FormControl isRequired>
        <FormLabel>Full name</FormLabel>
        <Input value={person.fullName} isReadOnly={!canEdit} onChange={(event) => onChange('fullName', event.target.value)} />
      </FormControl>
      {!isHead && (
        <FormControl isRequired>
          <FormLabel>Relationship to family head</FormLabel>
          <Input value={person.relationshipToHead} isReadOnly={!canEdit} onChange={(event) => onChange('relationshipToHead', event.target.value)} />
        </FormControl>
      )}
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
        <FormControl>
          <FormLabel>Gender</FormLabel>
          <Input value={person.gender || ''} isReadOnly={!canEdit} onChange={(event) => onChange('gender', event.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel>Mobile number</FormLabel>
          <Input value={person.phone || ''} isReadOnly={!canEdit} onChange={(event) => onChange('phone', event.target.value)} />
        </FormControl>
      </SimpleGrid>
      <FormControl>
        <FormLabel>Email</FormLabel>
        <Input type="email" value={person.email || ''} isReadOnly={!canEdit} onChange={(event) => onChange('email', event.target.value)} />
      </FormControl>
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
        <FormControl>
          <FormLabel>Occupation</FormLabel>
          <Input value={person.occupationStatus || ''} isReadOnly={!canEdit} onChange={(event) => onChange('occupationStatus', event.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel>Company / business</FormLabel>
          <Input value={person.companyName || ''} isReadOnly={!canEdit} onChange={(event) => onChange('companyName', event.target.value)} />
        </FormControl>
      </SimpleGrid>
      <Checkbox
        isChecked={person.sameResidentialAddress ?? true}
        isDisabled={!canEdit}
        onChange={(event) => onChange('sameResidentialAddress', event.target.checked)}
      >
        Lives at family address
      </Checkbox>
    </Stack>
  );

  if (loading) {
    return <AppShell><Text>Loading family details...</Text></AppShell>;
  }

  if (!family) {
    return (
      <AppShell>
        <Alert status="error"><AlertIcon />{error || 'Family not found.'}</Alert>
        <Button mt={4} onClick={() => router.push('/families')}>Back to directory</Button>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Button variant="link" colorScheme="teal" mb={4} onClick={() => router.push('/families')}>Back to Family Directory</Button>
      {error && <Alert status="error" mb={4}><AlertIcon />{error}</Alert>}
      <Text fontSize="sm" color="teal.600">{family.familyCode}</Text>
      <Heading as="h1" size="lg" mb={6}>{family.familyName}</Heading>
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        <Box className="card-surface" p={5}>
          <Heading size="md" mb={4}>Family details</Heading>
          <Stack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Family name</FormLabel>
              <Input value={family.familyName} isReadOnly={!canEdit} onChange={(event) => setFamily({ ...family, familyName: event.target.value })} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Area</FormLabel>
              <Select value={family.areaId} isDisabled={!canEdit} onChange={(event) => setFamily({ ...family, areaId: Number(event.target.value) })}>
                {areas.map((area) => <option key={area.id} value={area.id}>{area.areaName} ({area.city}, {area.state})</option>)}
              </Select>
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Residential address</FormLabel>
              <Input value={family.address} isReadOnly={!canEdit} onChange={(event) => setFamily({ ...family, address: event.target.value })} />
            </FormControl>
            <Text fontSize="sm" color="gray.600">Registration status: {family.registrationStatus}</Text>
          </Stack>
        </Box>
        <Box className="card-surface" p={5}>
          <Heading size="md" mb={4}>Family head</Heading>
          {family.headPerson
            ? renderPersonFields(family.headPerson, updateHead, true)
            : <Text>No family head details have been recorded.</Text>}
        </Box>
      </SimpleGrid>

      <Box mt={6}>
        <Heading size="md" mb={4}>Family members ({members.length})</Heading>
        <Stack spacing={4}>
          {members.map((member, index) => (
            <Box key={member.id ?? `new-${index}`} className="card-surface" p={5}>
              <Grid templateColumns="1fr auto" gap={3} alignItems="center" mb={4}>
                <Heading size="sm">Member {index + 1}</Heading>
                {canEdit && <Button size="sm" variant="outline" colorScheme="red" onClick={() => removeMember(member)}>Remove</Button>}
              </Grid>
              {renderPersonFields(member, (field, value) => updateMember(index, field, value))}
            </Box>
          ))}
          {members.length === 0 && <Text color="gray.600">No additional members have been recorded.</Text>}
          {canEdit && <Button alignSelf="flex-start" variant="outline" onClick={addMember}>Add family member</Button>}
          {canEdit && <Button alignSelf="flex-start" colorScheme="teal" onClick={saveChanges} isLoading={saving}>Save changes</Button>}
          {!canEdit && <Text fontSize="sm" color="gray.600">Only a super admin can edit family details.</Text>}
        </Stack>
      </Box>
    </AppShell>
  );
}
