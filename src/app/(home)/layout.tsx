import { Navbar } from "@/modules/home/ui/components/navbar";

interface Props {
  children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
  return (
    <main className="relative flex flex-col min-h-screen pb-chassis-grid">
      <Navbar />
      <div className="flex-1 flex flex-col pt-16 px-4 sm:px-5 pb-16">
        {children}
      </div>
    </main>
  );
};

export default Layout;
