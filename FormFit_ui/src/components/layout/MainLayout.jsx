import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './Navbar';
import Footer from './Footer';
import AdSlot from '../advertisements/AdSlot';

export default function MainLayout() {
  const announcement = useSelector(
    (state) => state.ui.publicSettings?.announcement
  );

  return (
    <div className="flex min-h-screen flex-col">
      {announcement && (
        <div className="bg-[#1E40AF] px-4 py-2 text-center text-xs font-medium text-white dark:bg-ff-info-bg dark:text-ff-link">
          {announcement}
        </div>
      )}
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <div className="mx-auto mt-10 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdSlot variant="banner" label="Sponsored" />
      </div>
      <Footer />
    </div>
  );
}
