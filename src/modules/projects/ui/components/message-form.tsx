"use client";

import { z } from "zod";
import { toast } from "sonner";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import TextareaAutosize from "react-textarea-autosize";
import { Loader2Icon, PlayIcon } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { Form, FormField } from "@/components/ui/form";

import { Usage } from "./usage";

interface Props {
  projectId: string;
}

const formSchema = z.object({
  value: z
    .string()
    .trim()
    .min(1, { message: "Prompt is required" })
    .max(10000, { message: "Prompt is too long" }),
});

export const MessageForm = ({ projectId }: Props) => {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: usage } = useQuery(trpc.usage.status.queryOptions());

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      value: "",
    },
  });

  const createMessage = useMutation(
    trpc.messages.create.mutationOptions({
      onSuccess: () => {
        form.reset();
        queryClient.invalidateQueries(
          trpc.messages.getMany.queryOptions({ projectId }),
        );
        queryClient.invalidateQueries(trpc.usage.status.queryOptions());
      },
      onError: (error) => {
        toast.error(error.message);

        if (error.data?.code === "TOO_MANY_REQUESTS") {
          router.push("/pricing");
        }
      },
    }),
  );

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await createMessage.mutateAsync({
      value: values.value,
      projectId,
    });
  };

  const [isFocused, setIsFocused] = useState(false);
  const isPending = createMessage.isPending;
  const isButtonDisabled = isPending || !form.formState.isValid;
  const showUsage = !!usage;

  return (
    <Form {...form}>
      <div>
        {showUsage && (
          <Usage
            points={usage.remainingPoints}
            msBeforeNext={usage.msBeforeNext}
          />
        )}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn(
            "pb-oled-well rounded-lg px-3 py-2 flex items-end gap-2 transition-colors",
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
                minRows={2}
                maxRows={7}
                aria-label="Describe changes or new features"
                className="flex-1 py-1 resize-none border-none outline-none bg-transparent text-sm text-[#F2F4EE] placeholder:text-[#676E62] caret-[#C8FF2E]"
                placeholder="Tweak or add a feature..."
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    form.handleSubmit(onSubmit)(e);
                  }
                }}
              />
            )}
          />
          <button
            type="submit"
            disabled={isButtonDisabled}
            aria-label="Send prompt"
            className="pb-key-acid size-10 rounded-lg inline-flex items-center justify-center shrink-0"
          >
            {isPending ? (
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <PlayIcon className="size-3.5 fill-current" aria-hidden="true" />
            )}
          </button>
        </form>
      </div>
    </Form>
  );
};
