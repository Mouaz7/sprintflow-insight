import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect } from 'react';
import { Button, CloseButton, IconButton } from '../Button';
import { Field } from '../Field';
import { Avatar, Badge } from '../Identity';
import { Menu } from '../Menu';
import { Tabs } from '../Tabs';
import { ToastProvider, useToast } from '../Toast';

const meta = {
  title: 'Design system/Primitives',
  component: Button,
  args: { children: 'Save' },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 12,
} as const;

export const Buttons: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <Button variant="primary" icon="plus">
          New task
        </Button>
        <Button>Cancel</Button>
        <Button variant="ghost">Show details</Button>
        <Button variant="danger-outline">Remove</Button>
        <Button variant="danger">Delete</Button>
      </div>
      <div style={row}>
        <Button variant="primary" size="sm">
          Save
        </Button>
        <Button size="sm" icon="filter">
          Filter (2)
        </Button>
        <Button variant="primary" busy>
          Saving
        </Button>
        <IconButton icon="more" label="More actions" />
        <CloseButton />
      </div>
    </div>
  ),
};

export const Fields: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 420 }}>
      <Field label="Title" hint="Shown on the task card." required>
        <input defaultValue="Retry schedule for soft declines" />
      </Field>
      <Field label="Story points" error="Enter a whole number from 0.">
        <input defaultValue="-2" inputMode="numeric" />
      </Field>
      <Field label="Description">
        <textarea rows={3} defaultValue="Retry after 1, 3 and 7 days." />
      </Field>
    </div>
  ),
};

export const MenuOpen: Story = {
  render: () => (
    <div
      style={{
        minHeight: 280,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-end',
      }}
    >
      <Menu
        defaultOpen
        trigger={<Avatar name="Demo Owner" size="sm" showName />}
        items={[
          { key: 'language', heading: 'Language' },
          { key: 'en', label: 'English', checked: true, onSelect: () => {} },
          { key: 'sv', label: 'Svenska', checked: false, onSelect: () => {} },
          { key: 'sep', separator: true },
          {
            key: 'theme',
            label: 'Dark theme',
            icon: 'moon',
            onSelect: () => {},
          },
          {
            key: 'out',
            label: 'Sign out',
            icon: 'logout',
            tone: 'danger',
            onSelect: () => {},
          },
        ]}
      />
    </div>
  ),
};

export const TabSet: Story = {
  render: () => (
    <Tabs
      label="Time and capacity"
      value="entries"
      tabs={[
        { id: 'timer', label: 'Timer', content: <p>Timer</p> },
        {
          id: 'entries',
          label: 'Entries',
          badge: 12,
          content: <p>Logged time for the selected week.</p>,
        },
        { id: 'report', label: 'Report', content: <p>Report</p> },
        { id: 'capacity', label: 'Capacity', content: <p>Capacity</p> },
      ]}
    />
  ),
};

export const People: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <Avatar name="Demo Owner" />
        <Avatar email="demo.developer@example.com" />
        <Avatar email="demo.designer@example.com" />
        <Avatar name="Sam Berg" size="sm" />
        <Avatar name="Lea Nilsson" showName />
      </div>
      <div style={row}>
        <Badge>To Do</Badge>
        <Badge tone="accent">In Progress</Badge>
        <Badge tone="success">Done</Badge>
        <Badge tone="danger">Blocked</Badge>
      </div>
    </div>
  ),
};

function ShowToasts() {
  const toast = useToast();
  useEffect(() => {
    toast('Task moved to Review.');
    toast('Live updates paused.', 'info');
    toast('Could not save task.', 'error');
  }, [toast]);
  return null;
}

export const Toasts: Story = {
  render: () => (
    <div style={{ minHeight: 220 }}>
      {/* The region is fixed in the app; keep it in the preview frame here. */}
      <style>{'.story-surface .toast-region { position: static; }'}</style>
      <ToastProvider>
        <ShowToasts />
      </ToastProvider>
    </div>
  ),
};
