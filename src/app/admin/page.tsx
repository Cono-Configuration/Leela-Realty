import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import { getAllEnquiries } from '@/lib/enquiries';
import { getAllProjects } from '@/lib/projects';
import { AdminDashboardClient, AdminLoginClient } from '@/components/admin/AdminClient';
import type { Enquiry, Project } from '@/types/project';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLoginClient />;
  }

  let projects: Project[] = [];
  let enquiries: Enquiry[] = [];
  let dbError: string | null = null;

  try {
    [projects, enquiries] = await Promise.all([getAllProjects(), getAllEnquiries()]);
  } catch (err) {
    dbError =
      err instanceof Error
        ? `Database connection error: ${err.message}`
        : 'Unable to connect to MySQL database.';
  }

  return (
    <AdminDashboardClient
      username={session.u}
      initialProjects={projects}
      initialEnquiries={enquiries}
      initialDbError={dbError}
    />
  );
}
