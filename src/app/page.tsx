"use client";

import { AppProvider } from "@/contexts/AppContext";
import { Layout } from "@/components/Layout";
import { KanbanBoard } from "@/components/KanbanBoard";

export default function Page() {
  return (
    <AppProvider data-oid="ih2_dzp">
      <Layout data-oid="zy0y3-c">
        <KanbanBoard data-oid=":_ayqqp" />
      </Layout>
    </AppProvider>);

}