import { useNavigate, useParams } from 'react-router-dom';

import { useOfPerson } from '@/app/of';
import {
  Alert,
  Button,
  Container,
  Skeleton,
  Stack,
  Typography,
} from '@/atoms';
import { AppShell } from '@/components/templates';

import s from './Of.module.scss';
import { OfPersonForm } from './OfPersonForm';

/**
 * A person of the "of" vertical: her card, her bio, her seed, the price of
 * the subscription and her content sets.
 */
export function OfPersonPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const person = useOfPerson(id ?? null);
  const data = person.data;

  return (
    <AppShell>
      <Container size="wide" className={s.page}>
        <div className={s.header}>
          <div>
            <Button
              variant="text"
              size="sm"
              onClick={() => navigate('/of/persons')}
            >
              ← All persons
            </Button>
          </div>
          {data ? (
            <Stack
              direction="horizontal"
              gap="12px"
              style={{ alignItems: 'baseline', flexWrap: 'wrap' }}
            >
              <Typography variant="h2">
                {data.name} {data.emoji ?? ''}, {data.age}
              </Typography>
              <Typography variant="caption" tone="muted">
                {data.id}
              </Typography>
            </Stack>
          ) : null}
        </div>

        {person.error ? (
          <Alert
            tone="warning"
            title="Unable to load the person"
            description={
              person.error instanceof Error
                ? person.error.message
                : 'Please try again.'
            }
          />
        ) : null}

        {person.isLoading ? <Skeleton height={320} /> : null}

        {data ? (
          // a new version from the server starts the form over: the drafts
          // are its initial state, not something to sync
          <OfPersonForm
            key={`${data.card}|${data.bio}|${data.seededAt}|${data.isEnabled}|${data.subscriptionCents}`}
            data={data}
          />
        ) : null}
      </Container>
    </AppShell>
  );
}
