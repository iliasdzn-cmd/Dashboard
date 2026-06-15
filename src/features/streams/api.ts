import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { Stream, StreamWithContacts, Contact } from "@/types/db";

// Fetch every stream plus its joined contacts in one round-trip. PostgREST can
// embed the join table, so we read streams with their stream_contacts(contacts).
export function useStreams() {
  return useQuery({
    queryKey: qk.streams,
    queryFn: async (): Promise<StreamWithContacts[]> => {
      const { data, error } = await supabase
        .from("streams")
        .select("*, stream_contacts(contact:contacts(*))")
        .order("date", { ascending: true })
        .order("start_time", { ascending: true, nullsFirst: true });
      if (error) throw error;

      return (data ?? []).map((row) => {
        const { stream_contacts, ...stream } = row as Stream & {
          stream_contacts: { contact: Contact | null }[];
        };
        const contacts = (stream_contacts ?? [])
          .map((sc) => sc.contact)
          .filter((c): c is Contact => Boolean(c));
        return { ...(stream as Stream), contacts };
      });
    },
  });
}

export type StreamInput = Partial<
  Omit<Stream, "id" | "user_id" | "created_at" | "updated_at">
> & { title: string; date: string };

export function useCreateStream() {
  return useMutation({
    mutationFn: async (input: StreamInput): Promise<Stream> => {
      const { data, error } = await supabase
        .from("streams")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as Stream;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.streams }),
  });
}

export function useUpdateStream() {
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Stream>;
    }): Promise<Stream> => {
      const { data, error } = await supabase
        .from("streams")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Stream;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.streams }),
  });
}

export function useDeleteStream() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("streams").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.streams });
      queryClient.invalidateQueries({ queryKey: qk.clips });
    },
  });
}

// Linking contacts to a stream ("met wie").
export function useSetStreamContacts() {
  return useMutation({
    mutationFn: async ({
      streamId,
      contactIds,
    }: {
      streamId: string;
      contactIds: string[];
    }) => {
      // Simple reconcile: wipe and re-insert the set for this stream.
      const { error: delErr } = await supabase
        .from("stream_contacts")
        .delete()
        .eq("stream_id", streamId);
      if (delErr) throw delErr;

      if (contactIds.length) {
        const { error: insErr } = await supabase.from("stream_contacts").insert(
          contactIds.map((contact_id) => ({
            stream_id: streamId,
            contact_id,
          })),
        );
        if (insErr) throw insErr;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.streams }),
  });
}
