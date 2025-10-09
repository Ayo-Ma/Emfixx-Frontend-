"use client";

import { useState } from "react";
import { Wrench, Package, Users } from "lucide-react";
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
  KPICard
} from "@/app/components/ui";

import Sidebar from "../components/Sidebar";

import DarkModeToggle from "@/app/components/ui/DarkModeToggle";

export default function UIDemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  return (

    
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] p-8 space-y-12 transition-colors">
      {/* Header with Dark Mode Toggle */}
      <header className="flex items-center justify-between pb-4 mb-8 border-b border-base">
        <h1 className="text-3xl font-bold">🎨 UI Demo</h1>
        <DarkModeToggle />
      </header>

      {/* ---- Form Components ---- */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">Form Components</h2>
        <div className="grid max-w-md gap-4">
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
        <h2 className="mb-4 text-xl font-semibold">Profile Components</h2>
        <div className="flex items-center gap-6">
          <Avatar src="/profile.jpg" alt="Profile" />
          <AvatarWithFallback name="John Doe" />
          <AvatarUpload onChange={() => { /* handle file upload here */ }} />
        </div>
      </section>

      {/* ---- Views Components ---- */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">View Components</h2>
        <div className="grid max-w-md gap-4">
          <Card>
            <p>This is a card component</p>
          </Card>
          <StatCard label="Users" value="1,230" />
          <ListItem title="Task 1" description="In progress" />
          <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <h3 className="mb-2 text-lg font-bold">Modal Title</h3>
            <p>This is a modal content example.</p>
          </Modal>
          <Tabs
            tabs={[
              { label: "Tab 1", content: <p>Content for Tab 1</p> },
              { label: "Tab 2", content: <p>Content for Tab 2</p> },
            ]}
          />
          <Pagination current={1} total={5} onPageChange={() => {}} />
          <Loader size={60}/>
          <Sidebar />

           <div className="flex flex-wrap gap-4">
      <KPICard
        title="Open Work Order"
        icon={<Wrench className="w-5 h-5" />}
        status="success"
        statusText="Under target"
        statusValue="92.00"
        mainValue="173"
        trendText="+5 since last week"
        trendDirection="up"
      />

      <KPICard
        title="Inventory Items"
        icon={<Package className="w-5 h-5" />}
        status="warning"
        statusText="Slightly above"
        statusValue="12.50"
        mainValue="2,341"
        trendText="-12 since last week"
        trendDirection="down"
      />

      <KPICard
        title="Technicians"
        icon={<Users className="w-5 h-5" />}
        status="error"
        statusText="Below target"
        statusValue="6.00"
        mainValue="23"
        trendText="-3 since last week"
        trendDirection="down"
      />

     
    </div>
         
        </div>
      </section>
    </div>
  );
}
