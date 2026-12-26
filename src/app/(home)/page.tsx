import { ProjectForm } from "@/modules/home/ui/components/project-form";
import { ProjectsList } from "@/modules/home/ui/components/projects-list";

const Page = () => {
  return (
    <div className="flex flex-col max-w-6xl mx-auto w-full pt-8 sm:pt-10 gap-7">
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.04] text-[#F2F4EE]">
            Patch a prompt.
            <br />
            <span className="text-[#C8FF2E]">Jam a live app.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#B8BEB2] mt-3 max-w-xl">
            Describe what you want to build, spin up an isolated Next.js 15
            sandbox, and iterate live without losing a single file.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded text-[11px] font-mono font-bold uppercase tracking-wider bg-[#22C55E]/15 text-[#86EFAC] border border-[#22C55E]/30">
            <span className="size-2 rounded-full pb-led-live" aria-hidden="true" />
            Sandboxes Ready
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-mono font-bold uppercase tracking-wider bg-[#0A0B0A] text-[#969E90] border border-[#2E322C]">
            Auto-Refund on Error
          </span>
        </div>
      </section>

      <ProjectForm />
      <ProjectsList />
    </div>
  );
};

export default Page;
