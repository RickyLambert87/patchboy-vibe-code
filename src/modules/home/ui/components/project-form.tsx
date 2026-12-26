"use client";

import { z } from "zod";
import { toast } from "sonner";
import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import TextareaAutosize from "react-textarea-autosize";
import { Loader2Icon, PlayIcon } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { Form, FormField } from "@/components/ui/form";

import { PROJECT_TEMPLATES } from "../../constants";

const formSchema = z.object({
  value: z
    .string()
    .trim()
    .min(1, { message: "Prompt is required" })
    .max(10000, { message: "Prompt is too long" }),
});

export const ProjectForm = () => {
  const router = useRouter();
  const trpc = useTRPC();
  const clerk = useClerk();
  const queryClient = useQueryClient();
  const [activePadCode, setActivePadCode] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      value: "",
    },
  });

  const currentValue = form.watch("value");

  const createProject = useMutation(
    trpc.projects.create.mutationOptions({
      onSuccess: (data) => {
        queryClient.invalidateQueries(trpc.projects.getMany.queryOptions());
        queryClient.invalidateQueries(trpc.usage.status.queryOptions());
        router.push(`/projects/${data.id}`);
      },
      onError: (error) => {
        toast.error(error.message);

        if (error.data?.code === "UNAUTHORIZED") {
          clerk.openSignIn();
        }

        if (error.data?.code === "TOO_MANY_REQUESTS") {
          router.push("/pricing");
        }
      },
    }),
  );

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await createProject.mutateAsync({
      value: values.value,
    });
  };

  const onSelectPad = (code: string, prompt: string) => {
    setActivePadCode(code);
    form.setValue("value", prompt, {
      shouldDirty: true,
      shouldValidate: true,
      shouldTouch: true,
    });
  };

  const isPending = createProject.isPending;
  const isButtonDisabled = isPending || !form.formState.isValid;

  return (
    <Form {...form}>
      <section
        aria-label="Prompt composer deck"
        className="rounded-xl border border-[#3C423A] bg-gradient-to-b from-[#1E211D] to-[#171916] p-4 sm:p-5 shadow-[0_18px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4"
      >
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#858C80]">
          <span>PROMPT DECK // CH 01</span>
          <span className="tabular-nums">
            {currentValue.length.toLocaleString()} / 10,000 CHARS
          </span>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn(
            "pb-oled-well rounded-lg overflow-hidden transition-colors",
            isFocused && "border-[#C8FF2E]",
          )}
        >
          <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
              <TextareaAutosize
                {...field}
                disabled={isPending}
                onFocus={() => setIsFocused(true)}
                onBlur={() => {
                  field.onBlur();
                  setIsFocused(false);
                }}
                onChange={(e) => {
                  field.onChange(e);
                  if (activePadCode) setActivePadCode(null);
                }}
                minRows={3}
                maxRows={8}
                aria-label="Describe the web app you want to build"
                className="w-full px-4 py-4 resize-none border-none outline-none bg-transparent text-base text-[#F2F4EE] placeholder:text-[#676E62] caret-[#C8FF2E]"
                placeholder="Patch your idea here — e.g. Build a synth-inspired habit tracker with streak heatmaps and local persistence..."
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    form.handleSubmit(onSubmit)(e);
                  }
                }}
              />
            )}
          />
          <div className="px-3.5 py-2.5 border-t border-[#1E211D] bg-[#0F110F] flex items-center justify-between gap-3 flex-wrap">
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-[#858C80]">
              CTRL / ⌘ + ENTER TO LAUNCH SANDBOX
            </span>
            <button
              type="submit"
              disabled={isButtonDisabled}
              aria-label="Patch and run build"
              className="ml-auto pb-key-acid min-h-11 px-5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
            >
              {isPending ? (
                <>
                  <Loader2Icon
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Launching...</span>
                </>
              ) : (
                <>
                  <PlayIcon className="size-3.5 fill-current" aria-hidden="true" />
                  <span>Patch &amp; Run</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#858C80] pt-1">
          <span>STARTER PADS — TAP TO LOAD PRESET</span>
          <span className="hidden sm:inline">6 REACT 19 PRESETS</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          {PROJECT_TEMPLATES.map((template) => {
            const isLit = activePadCode === template.code;
            return (
              <button
                key={template.code}
                type="button"
                onClick={() => onSelectPad(template.code, template.prompt)}
                className={cn(
                  "pb-pad min-h-[76px] p-3.5 rounded-lg text-left flex flex-col justify-between gap-2",
                  isLit && "pb-pad-lit",
                )}
              >
                <div className="flex items-center justify-between w-full font-mono text-[10px] tracking-wider text-[#858C80]">
                  <span>{template.code}</span>
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      isLit ? "pb-led-acid" : "pb-led-off",
                    )}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#F2F4EE]">
                    {template.title}
                  </div>
                  <div className="text-xs text-[#858C80]">
                    {template.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </Form>
  );
};
