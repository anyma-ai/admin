import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useCreateOfPerson, useOfPersons } from '@/app/of';
import {
  Alert,
  Badge,
  Button,
  Card,
  Container,
  EmptyState,
  Field,
  Input,
  Skeleton,
  Stack,
  Table,
  Typography,
} from '@/atoms';
import { AppShell } from '@/components/templates';

import s from './Of.module.scss';
import { formatMoney } from './ofFormat';
import { OfTotalsCard } from './OfTotalsCard';

const COLUMNS = [
  { key: 'name', label: 'Person' },
  { key: 'kind', label: 'Kind' },
  { key: 'status', label: 'Status' },
  { key: 'seed', label: 'Seed' },
  { key: 'price', label: 'Subscription' },
];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The persons of the "of" vertical: the models whose page the bot is. A
 * person is made once from a character of the main bots — the name, the
 * looks, the LoRA and the voice — and lives on her own from then on; a real
 * model is made from her name and age. The list; a person opens on a click.
 */
export function OfPersonsPage() {
  const navigate = useNavigate();
  const persons = useOfPersons();
  const create = useCreateOfPerson();
  const [characterId, setCharacterId] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');

  const id = characterId.trim();
  const realName = name.trim();
  const realAge = Number(age);
  const isRealValid =
    Boolean(realName) && Number.isInteger(realAge) && realAge >= 18;
  const list = persons.data ?? [];

  return (
    <AppShell>
      <Container size="wide" className={s.page}>
        <div className={s.header}>
          <Typography variant="h2">OF persons</Typography>
          <Typography variant="body" tone="muted">
            The models of the demo. The bot is the page of the one named in
            OF_PERSON_ID, or of the first one that talks to fans.
          </Typography>
        </div>

        <OfTotalsCard />

        {persons.error ? (
          <Alert
            tone="warning"
            title="Unable to load the persons"
            description={
              persons.error instanceof Error
                ? persons.error.message
                : 'Please try again.'
            }
          />
        ) : null}

        {persons.isLoading ? <Skeleton height={240} /> : null}

        {list.length ? (
          <Table
            columns={COLUMNS}
            rows={list.map((person) => ({
              name: (
                <Typography variant="body">
                  {person.name} {person.emoji ?? ''}, {person.age}
                </Typography>
              ),
              kind: person.bio ? 'real model' : 'made from a character',
              status: (
                <Badge tone={person.isEnabled ? 'success' : undefined}>
                  {person.isEnabled ? 'Talks to fans' : 'Off'}
                </Badge>
              ),
              seed: person.seed ? 'yes' : 'no seed yet',
              price: formatMoney(person.subscriptionCents),
            }))}
            scrollable
            getRowProps={(_row, index) => ({
              className: s.row,
              onClick: () => navigate(`/of/persons/${list[index].id}`),
            })}
          />
        ) : null}

        {!persons.isLoading && !persons.error && !list.length ? (
          <EmptyState
            title="Nobody yet"
            description="Make the first person from a character below."
          />
        ) : null}

        <Card padding="md">
          <Stack gap="12px">
            <Typography variant="h3">New person</Typography>
            <Stack
              direction="horizontal"
              gap="8px"
              style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}
            >
              <Field
                label="Character id"
                labelFor="of-new-character"
                hint="Her name, looks, LoRA and voice are taken from this character once. Nothing else of it is used."
              >
                <Input
                  id="of-new-character"
                  value={characterId}
                  placeholder="ec6c8d64-da6e-4c4d-a43e-c9d5c91be473"
                  invalid={Boolean(id) && !UUID.test(id)}
                  onChange={(event) => setCharacterId(event.target.value)}
                  style={{ width: 360 }}
                />
              </Field>
              <Button
                variant="primary"
                size="sm"
                disabled={!UUID.test(id) || create.isPending}
                loading={create.isPending}
                onClick={() =>
                  create.mutate(
                    { characterId: id },
                    {
                      onSuccess: (row) => {
                        setCharacterId('');
                        navigate(`/of/persons/${row.id}`);
                      },
                    },
                  )
                }
              >
                Create
              </Button>
            </Stack>
            <Stack
              direction="horizontal"
              gap="8px"
              style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}
            >
              <Field
                label="Or a real model: name"
                labelFor="of-new-name"
                hint="No character behind her: no LoRA, no voice. Her bio is filled in after she is created."
              >
                <Input
                  id="of-new-name"
                  value={name}
                  placeholder="Elena"
                  onChange={(event) => setName(event.target.value)}
                  style={{ width: 240 }}
                />
              </Field>
              <Field label="Age" labelFor="of-new-age">
                <Input
                  id="of-new-age"
                  type="number"
                  min={18}
                  value={age}
                  invalid={Boolean(age) && !(realAge >= 18)}
                  onChange={(event) => setAge(event.target.value)}
                  style={{ width: 100 }}
                />
              </Field>
              <Button
                variant="primary"
                size="sm"
                disabled={!isRealValid || create.isPending}
                loading={create.isPending}
                onClick={() =>
                  create.mutate(
                    { name: realName, age: realAge },
                    {
                      onSuccess: (row) => {
                        setName('');
                        setAge('');
                        navigate(`/of/persons/${row.id}`);
                      },
                    },
                  )
                }
              >
                Create
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Container>
    </AppShell>
  );
}
