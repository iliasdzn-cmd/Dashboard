import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { Note } from "@/types/db";

export function useNotes() {
  return useQuery({
    queryKey: qk.notes,
    queryFn: async (): Promise<Note[]> => {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .order("pinned", { ascending: false })
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Note[];
    },
  });
}

export type NoteInput = Partial<
  Omit<Note, "id" | "user_id" | "created_at" | "updated_at">
>;

export function useCreateNote() {
  return useMutation({
    mutationFn: async (input: NoteInput): Promise<Note> => {
      const { data, error } = await supabase
        .from("notes")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as Note;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.notes }),
  });
}

export function useUpdateNote() {
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Note> }) => {
      const { data, error } = await supabase
        .from("notes")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Note;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.notes }),
  });
}

export function useDeleteNote() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.notes }),
  });
}
