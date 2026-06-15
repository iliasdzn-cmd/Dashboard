import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { FormatTemplate } from "@/types/db";

export function useTemplates() {
  return useQuery({
    queryKey: qk.templates,
    queryFn: async (): Promise<FormatTemplate[]> => {
      const { data, error } = await supabase
        .from("format_templates")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as FormatTemplate[];
    },
  });
}

export type TemplateInput = Partial<
  Omit<FormatTemplate, "id" | "user_id" | "created_at" | "updated_at">
> & { name: string };

export function useCreateTemplate() {
  return useMutation({
    mutationFn: async (input: TemplateInput): Promise<FormatTemplate> => {
      const { data, error } = await supabase
        .from("format_templates")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as FormatTemplate;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.templates }),
  });
}

export function useUpdateTemplate() {
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<FormatTemplate>;
    }) => {
      const { data, error } = await supabase
        .from("format_templates")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as FormatTemplate;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.templates }),
  });
}

export function useDeleteTemplate() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("format_templates")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.templates }),
  });
}
