"use client";

import { useState, useTransition } from "react";
import { TEMPLATES } from "@/lib/cv/templates";
import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import { createResume } from "@/lib/cv/actions";

export function TemplateGallery() {
  const { toast } = useToast();
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSelect(templateId: string) {
    setCreatingId(templateId);
    startTransition(async () => {
      try {
        await createResume(templateId);
      } catch (error) {
        // redirect() lança internamente — só tratamos erros reais.
        if (error instanceof Error && !error.message.includes("NEXT_REDIRECT")) {
          toast(error.message, "error");
          setCreatingId(null);
        }
      }
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {TEMPLATES.map((template) => (
        <div
          key={template.id}
          className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="aspect-[3/4] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800">
            <TemplatePreview templateId={template.id} />
          </div>

          <div className="flex flex-1 flex-col gap-3 p-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {template.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {template.description}
              </p>
            </div>

            <Button
              onClick={() => handleSelect(template.id)}
              isLoading={isPending && creatingId === template.id}
              disabled={isPending}
              className="mt-auto w-full"
            >
              Usar este modelo
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
