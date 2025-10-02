"use client";

import { useState } from "react";
import {
  Input,
  TextArea,
  Select,
  Checkbox,
  RadioGroup,
  Switch,
  Button,
  ErrorMessage,
  Avatar,
  AvatarWithFallback,
  AvatarUpload,
  Card,
  StatCard,
  ListItem,
  Modal,
  Tabs,
  Pagination,
  Loader,
} from "@/app/components/ui";
import DarkModeToggle from "@/app/components/ui/DarkModeToggle";

export default function UIDemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] p-8 space-y-12 transition-colors">
      {/* Header with Dark Mode Toggle */}
      <header className="flex justify-between items-center mb-8 border-b border-base pb-4">
        <h1 className="text-3xl font-bold">🎨 UI Demo</h1>
        <DarkModeToggle />
      </header>

      {/* ---- Form Components ---- */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Form Components</h2>
        <div className="grid gap-4 max-w-md">
          <Input label="Name" placeholder="Enter your name" />
          <TextArea label="Message" placeholder="Write something..." />
          <Select
            label="Country"
            options={[
              { label: "Nigeria", value: "ng" },
              { label: "USA", value: "us" },
            ]}
          />
          <Checkbox label="Accept terms & conditions" />
          <label className="font-medium">Gender</label>
          <RadioGroup
            name="gender"
            options={[
              { label: "Male", value: "male" },
              { label: "Female", value: "female" },
            ]}
            onChange={() => {}}
          />
          <Switch
            checked={notificationsEnabled}
            onChange={() => setNotificationsEnabled((prev) => !prev)}
          />
          <span>Enable notifications</span>
          <Button>Submit</Button>
          <ErrorMessage message="This field is required" />
        </div>
      </section>

      {/* ---- Profile Components ---- */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Profile Components</h2>
        <div className="flex items-center gap-6">
          <Avatar src="/profile.jpg" alt="Profile" />
          <AvatarWithFallback name="John Doe" />
          <AvatarUpload onChange={() => { /* handle file upload here */ }} />
        </div>
      </section>

      {/* ---- Views Components ---- */}
      <section>
        <h2 className="text-xl font-semibold mb-4">View Components</h2>
        <div className="grid gap-4 max-w-md">
          <Card>
            <p>This is a card component</p>
          </Card>
          <StatCard label="Users" value="1,230" />
          <ListItem title="Task 1" description="In progress" />
          <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <h3 className="text-lg font-bold mb-2">Modal Title</h3>
            <p>This is a modal content example.</p>
          </Modal>
          <Tabs
            tabs={[
              { label: "Tab 1", content: <p>Content for Tab 1</p> },
              { label: "Tab 2", content: <p>Content for Tab 2</p> },
            ]}
          />
          <Pagination current={1} total={5} onPageChange={() => {}} />
          <Loader />
        </div>
      </section>
    </div>
  );
}
