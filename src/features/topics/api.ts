import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { Topic } from "@/types/db";

export function useTopics() {
  return useQuery({
    queryKey: qk.topics,
    queryFn: async (): Promise<Topic[]> => {
      const { data, error } = await supabase
        .from("topics")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Topic[];
    },
  });
}

export type TopicInput = Partial<
  Omit<Topic, "id" | "user_id" | "created_at" | "updated_at">
> & { title: string };

export function useCreateTopic() {
  return useMutation({
    mutationFn: async (input: TopicInput): Promise<Topic> => {
      const { data, error } = await supabase
        .from("topics")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as Topic;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.topics }),
  });
}

export function useUpdateTopic() {
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Topic> }) => {
      const { data, error } = await supabase
        .from("topics")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Topic;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.topics }),
  });
}

export function useDeleteTopic() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("topics").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.topics }),
  });
}
