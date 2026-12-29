import { useGfChatPurchases } from '@/app/gf';
import { Badge, Card, Skeleton, Stack, Typography } from '@/atoms';

import s from './Gf.module.scss';
import { formatDateTime } from './gfFormat';

/**
 * What he has bought in this chat: the subscription (of the user, not of the
 * chat), gifts, voice messages and photos opened for air. In a chat of the
 * web the same is paid with credits, and there are no gifts.
 */
export function GfPurchasesCard({ chatId }: { chatId: string | null }) {
  const purchases = useGfChatPurchases(chatId);
  const data = purchases.data;
  const air = data ? data.gifts.air + data.voices.air + data.photos.air : 0;
  // air in the bot, credits on the web
  const unit = data?.currency ?? 'air';
  const isWeb = unit === 'credits';

  return (
    <Card padding="md">
      <Stack gap="12px">
        <Stack
          direction="horizontal"
          gap="8px"
          style={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography variant="h3">Purchases</Typography>
          {data ? (
            <Badge>
              {air} {unit}
            </Badge>
          ) : null}
        </Stack>

        {purchases.isLoading ? <Skeleton height={80} /> : null}

        {data ? (
          <Stack gap="6px">
            <Row label="Subscription">
              {data.subscription.active ? (
                <>
                  <Badge tone="success" className={s.chip}>
                    active
                  </Badge>
                  {data.subscription.until
                    ? ` until ${formatDateTime(data.subscription.until)}`
                    : ''}
                </>
              ) : (
                <Badge outline className={s.chip}>
                  none
                </Badge>
              )}
            </Row>
            {isWeb ? null : (
              <Row label="Gifts">
                {data.gifts.count} · {data.gifts.air} {unit}
                {data.gifts.names.length
                  ? ` · ${data.gifts.names.join(', ')}`
                  : ''}
              </Row>
            )}
            <Row label="Voices">
              {data.voices.count} · {data.voices.air} {unit}
            </Row>
            <Row label="Photos">
              {data.photos.bought} bought of {data.photos.paid} paid ·{' '}
              {data.photos.air} {unit}
            </Row>
            <Typography variant="caption" tone="muted">
              {isWeb
                ? "Credits at today's prices; the credits of his messages are not counted here. The subscription is the user's, not this chat's."
                : "Air at today's prices. The subscription is the user's, not this chat's."}
            </Typography>
          </Stack>
        ) : null}
      </Stack>
    </Card>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Stack
      direction="horizontal"
      gap="8px"
      style={{ alignItems: 'baseline', flexWrap: 'wrap' }}
    >
      <Typography variant="body" tone="muted" style={{ minWidth: 96 }}>
        {label}
      </Typography>
      <Typography variant="body">{children}</Typography>
    </Stack>
  );
}
