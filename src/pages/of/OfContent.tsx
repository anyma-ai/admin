import { useState } from 'react';

import { useOfContent, useOfSets } from '@/app/of';
import {
  Badge,
  Button,
  Field,
  Input,
  Modal,
  Skeleton,
  Stack,
  Switch,
  Tabs,
  Textarea,
  Typography,
} from '@/atoms';
import type { IOfMedia, IOfPack, IOfSet } from '@/common/types';

const LEVEL = ['dressed', 'teasing', 'nude', 'explicit'];

const length = (sec: number | null) =>
  sec ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : '';

type Content = ReturnType<typeof useOfContent>;

/**
 * The content of a real model: her sets, by the packs of the agency's
 * content plan. The files are imported by a script
 * (scripts/of-import-set.ts); here a set is read, corrected and switched on.
 */
export function OfContent({ personId }: { personId: string }) {
  const sets = useOfSets(personId);
  const content = useOfContent(personId);
  const [opened, setOpened] = useState<IOfMedia | null>(null);
  const [tab, setTab] = useState<string | null>(null);

  const all = sets.data ?? [];
  // the set of the open tab; the first one until a tab is chosen
  const current = all.find((set) => set.id === tab) ?? all[0];

  return (
    <Stack gap="12px">
      <Typography variant="body">Content sets</Typography>
      {sets.isLoading ? <Skeleton height={80} /> : null}
      {!sets.isLoading && !all.length ? (
        <Typography variant="caption" tone="muted">
          No sets yet. A set of a real model — her photos and videos, by the
          packs of the content plan — is imported with
          scripts/of-import-set.ts.
        </Typography>
      ) : null}
      {all.length > 1 ? (
        <Tabs
          items={all.map((set) => ({
            value: set.id,
            label: `${set.title}${set.isEnabled ? '' : ' · off'}`,
          }))}
          value={current.id}
          onChange={setTab}
        />
      ) : null}
      {current ? (
        <SetCard
          key={current.id}
          set={current}
          content={content}
          onOpen={setOpened}
        />
      ) : null}

      <Modal
        open={Boolean(opened)}
        title={opened?.source}
        onClose={() => setOpened(null)}
      >
        {opened?.url && opened.type === 'video' ? (
          <video
            src={opened.url}
            poster={opened.posterUrl ?? undefined}
            controls
            style={{ maxWidth: '100%', maxHeight: '70vh', display: 'block' }}
          />
        ) : null}
        {opened?.url && opened.type === 'photo' ? (
          <img
            src={opened.url}
            alt={opened.source}
            style={{
              maxWidth: '100%',
              maxHeight: '70vh',
              borderRadius: 8,
              display: 'block',
              margin: '0 auto',
            }}
          />
        ) : null}
      </Modal>
    </Stack>
  );
}

function SetCard({
  set,
  content,
  onOpen,
}: {
  set: IOfSet;
  content: Content;
  onOpen: (media: IOfMedia) => void;
}) {
  const [story, setStory] = useState(set.story);
  const [look, setLook] = useState(set.look);
  const [place, setPlace] = useState(set.place);

  const isChanged =
    story !== set.story || look !== set.look || place !== set.place;
  const files = set.packs.reduce((n, p) => n + p.media.length, 0);

  return (
    <Stack
      gap="12px"
      style={{
        border: '1px solid var(--border-color, #e5e5e5)',
        borderRadius: 12,
        padding: 12,
      }}
    >
      <Stack
        direction="horizontal"
        gap="8px"
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <Stack
          direction="horizontal"
          gap="8px"
          style={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography variant="h3">{set.title}</Typography>
          <Badge tone={set.isEnabled ? 'success' : undefined}>
            {set.isEnabled ? 'Played to fans' : 'Off'}
          </Badge>
          <Badge outline>
            {set.packs.length} packs · {files} files
          </Badge>
        </Stack>
        <Switch
          label="Played to fans"
          checked={set.isEnabled}
          disabled={content.set.isPending || (!files && !set.isEnabled)}
          onChange={(event) =>
            content.set.mutate({
              id: set.id,
              data: { isEnabled: event.target.checked },
            })
          }
        />
      </Stack>

      <Field
        label="Story"
        labelFor={`of-set-story-${set.id}`}
        hint="What has happened, as she tells it. While the set is played, this is where the chat is."
      >
        <Textarea
          id={`of-set-story-${set.id}`}
          rows={2}
          fullWidth
          value={story}
          onChange={(event) => setStory(event.target.value)}
        />
      </Field>
      <Stack direction="horizontal" gap="8px" style={{ flexWrap: 'wrap' }}>
        <Field label="She wears" labelFor={`of-set-look-${set.id}`}>
          <Input
            id={`of-set-look-${set.id}`}
            value={look}
            onChange={(event) => setLook(event.target.value)}
            style={{ width: 420 }}
          />
        </Field>
        <Field label="Where" labelFor={`of-set-place-${set.id}`}>
          <Input
            id={`of-set-place-${set.id}`}
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            style={{ width: 280 }}
          />
        </Field>
      </Stack>
      <div>
        <Button
          variant="secondary"
          size="sm"
          disabled={!isChanged || content.set.isPending}
          loading={content.set.isPending}
          onClick={() =>
            content.set.mutate({ id: set.id, data: { story, look, place } })
          }
        >
          Save the scene
        </Button>
      </div>

      {set.packs.map((pack) => (
        <PackCard key={pack.id} pack={pack} content={content} onOpen={onOpen} />
      ))}
    </Stack>
  );
}

function PackCard({
  pack,
  content,
  onOpen,
}: {
  pack: IOfPack;
  content: Content;
  onOpen: (media: IOfMedia) => void;
}) {
  const captionsText = pack.captions.join('\n\n');
  const [meaning, setMeaning] = useState(pack.meaning);
  const [captions, setCaptions] = useState(captionsText);
  const [theme, setTheme] = useState(pack.theme);

  const isChanged =
    meaning !== pack.meaning ||
    captions !== captionsText ||
    theme !== pack.theme;
  const isPpv = pack.kind === 'ppv';
  const photos = pack.media.filter((m) => m.type === 'photo').length;
  const videos = pack.media.length - photos;
  const gifts = pack.media.filter((m) => m.isGift).length;

  return (
    <Stack
      gap="8px"
      style={{
        borderTop: '1px solid var(--border-color, #e5e5e5)',
        paddingTop: 12,
        opacity: pack.isEnabled ? 1 : 0.55,
      }}
    >
      <Stack
        direction="horizontal"
        gap="8px"
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <Stack
          direction="horizontal"
          gap="8px"
          style={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography variant="body">
            {pack.number}. {pack.title}
          </Typography>
          <Badge tone={isPpv ? 'warning' : undefined}>
            {isPpv ? 'ppv' : 'warm-up'}
          </Badge>
          <Badge outline>{LEVEL[pack.explicitness] ?? pack.explicitness}</Badge>
          <Badge outline>
            {photos} photos{videos ? ` · ${videos} videos` : ''}
          </Badge>
          {isPpv ? <Badge outline>{gifts} gifts</Badge> : null}
        </Stack>
        <Switch
          label="In the order"
          checked={pack.isEnabled}
          disabled={content.pack.isPending}
          onChange={(event) =>
            content.pack.mutate({
              id: pack.id,
              data: { isEnabled: event.target.checked },
            })
          }
        />
      </Stack>

      <Field
        label="What is on it"
        labelFor={`of-pack-meaning-${pack.id}`}
        hint="What she does there, in plain words: her caption is written from this."
      >
        <Textarea
          id={`of-pack-meaning-${pack.id}`}
          rows={2}
          fullWidth
          value={meaning}
          onChange={(event) => setMeaning(event.target.value)}
        />
      </Field>
      <Field
        label="Captions of the chatters"
        labelFor={`of-pack-captions-${pack.id}`}
        hint="Samples of the manner, an empty line between two. She does not send them as they are."
      >
        <Textarea
          id={`of-pack-captions-${pack.id}`}
          rows={captions ? 3 : 1}
          fullWidth
          value={captions}
          onChange={(event) => setCaptions(event.target.value)}
        />
      </Field>
      <Stack
        direction="horizontal"
        gap="8px"
        style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}
      >
        <Field
          label="Theme"
          labelFor={`of-pack-theme-${pack.id}`}
          hint="A word or two his wish is matched to."
        >
          <Input
            id={`of-pack-theme-${pack.id}`}
            value={theme}
            onChange={(event) => setTheme(event.target.value)}
            style={{ width: 200 }}
          />
        </Field>
        <Button
          variant="secondary"
          size="sm"
          disabled={!isChanged || content.pack.isPending}
          loading={content.pack.isPending}
          onClick={() =>
            content.pack.mutate({
              id: pack.id,
              data: {
                meaning,
                theme,
                captions: captions
                  .split(/\n\s*\n/)
                  .map((c) => c.trim())
                  .filter(Boolean),
              },
            })
          }
        >
          Save the pack
        </Button>
      </Stack>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
          gap: '8px',
        }}
      >
        {pack.media.map((m) => {
          const preview = m.type === 'video' ? m.posterUrl : m.url;

          return (
            <div key={m.id} title={m.source}>
              {preview ? (
                <button
                  type="button"
                  onClick={() => onOpen(m)}
                  aria-label={`Open ${m.source}`}
                  style={{
                    padding: 0,
                    border: 0,
                    background: 'none',
                    cursor: 'zoom-in',
                    display: 'block',
                    width: '100%',
                  }}
                >
                  <img
                    src={preview}
                    alt={m.source}
                    loading="lazy"
                    style={{
                      width: '100%',
                      borderRadius: 8,
                      display: 'block',
                      outline: m.isGift
                        ? '3px solid var(--color-success, #2e9e5b)'
                        : undefined,
                    }}
                  />
                </button>
              ) : (
                <Skeleton height={140} />
              )}
              <Typography variant="caption" tone="muted">
                {m.type === 'video' ? `video ${length(m.durationSec)}` : 'photo'}
                {m.isGift ? ' · gift' : ''}
              </Typography>
              {isPpv && m.type === 'photo' ? (
                <div>
                  <Button
                    variant="text"
                    size="sm"
                    disabled={content.media.isPending}
                    onClick={() =>
                      content.media.mutate({
                        id: m.id,
                        data: { isGift: !m.isGift },
                      })
                    }
                  >
                    {m.isGift ? 'Sell with the pack' : 'Make a gift'}
                  </Button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {isPpv ? (
        <Typography variant="caption" tone="muted">
          A gift is not sold with the pack: it comes free after he has bought
          it. By default the last photos of the pack.
        </Typography>
      ) : null}
    </Stack>
  );
}
