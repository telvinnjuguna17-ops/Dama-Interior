import Sidebar from './Sidebar';

export default function DashboardLayout({ children }) {
  return (
    <div className="min-[861px]:flex">
      <Sidebar />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}