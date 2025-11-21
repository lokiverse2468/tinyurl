import { getLinks } from './actions';
import LinkForm from './components/LinkForm';
import LinksTable from './components/LinksTable';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const links = await getLinks();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">TinyLink</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1"></div>
          <LinkForm />
        </div>

        <LinksTable links={links} />
      </main>
    </div>
  );
}
