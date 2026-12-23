import { Suspense } from "react";
import { RemoteMfeLoader } from "@/components/RemoteMfeLoader";

const adminRemoteUrl =
  process.env.NEXT_PUBLIC_MFE_ADMIN_URL ?? "http://localhost:3003";

export default function AdminPage({
  params,
}: PageProps<"/admin/[[...slug]]">) {
  return (
    <main className="container mx-auto py-8">
      <Suspense fallback={<div className="p-4 animate-pulse">Загрузка модуля...</div>}>
        <AdminRemote params={params} />
      </Suspense>
    </main>
  );
}

async function AdminRemote({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;

  return (
    <RemoteMfeLoader
      remoteUrl={`${adminRemoteUrl}/assets/remoteEntry.js`}
      scope="mfe_admin"
      module="./AdminApp"
      componentProps={{ slug }}
    />
  );
}
