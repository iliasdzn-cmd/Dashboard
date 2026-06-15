import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { Task } from "@/types/db";

export function useTasks() {
  return useQuery({
    queryKey: qk.tasks,
    queryFn: async (): Promise<Task[]> => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("done", { ascending: true })
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Task[];
    },
  });
}

export type TaskInput = Partial<
  Omit<Task, "id" | "user_id" | "created_at" | "updated_at">
> & { title: string };

export function useCreateTask() {
  return useMutation({
    mutationFn: async (input: TaskInput): Promise<Task> => {
      const { data, error } = await supabase
        .from("tasks")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as Task;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.tasks }),
  });
}

export function useUpdateTask() {
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Task> }) => {
      const { data, error } = await supabase
        .from("tasks")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Task;
    },
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: qk.tasks });
      const prev = queryClient.getQueryData<Task[]>(qk.tasks);
      if (prev) {
        queryClient.setQueryData<Task[]>(
          qk.tasks,
          prev.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        );
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(qk.tasks, ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.tasks }),
  });
}

export function useDeleteTask() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.tasks }),
  });
}
