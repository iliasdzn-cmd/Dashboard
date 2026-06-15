import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { Clip } from "@/types/db";

export function useClips() {
  return useQuery({
    queryKey: qk.clips,
    queryFn: async (): Promise<Clip[]> => {
      const { data, error } = await supabase
        .from("clips")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Clip[];
    },
  });
}

export type ClipInput = Partial<
  Omit<Clip, "id" | "user_id" | "created_at" | "updated_at">
> & { title: string };

export function useCreateClip() {
  return useMutation({
    mutationFn: async (input: ClipInput): Promise<Clip> => {
      const { data, error } = await supabase
        .from("clips")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as Clip;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.clips }),
  });
}

export function useUpdateClip() {
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Clip> }) => {
      const { data, error } = await supabase
        .from("clips")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Clip;
    },
    // Keep the board snappy: optimistically move the card before the round-trip.
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: qk.clips });
      const prev = queryClient.getQueryData<Clip[]>(qk.clips);
      if (prev) {
        queryClient.setQueryData<Clip[]>(
          qk.clips,
          prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        );
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(qk.clips, ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.clips }),
  });
}

export function useDeleteClip() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clips").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.clips }),
  });
}
