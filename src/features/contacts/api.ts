import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { qk, queryClient } from "@/lib/queryClient";
import type { Contact } from "@/types/db";

export function useContacts() {
  return useQuery({
    queryKey: qk.contacts,
    queryFn: async (): Promise<Contact[]> => {
      const { data, error } = await supabase
        .from("contacts")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Contact[];
    },
  });
}

export type ContactInput = Partial<
  Omit<Contact, "id" | "user_id" | "created_at" | "updated_at">
> & { name: string };

export function useCreateContact() {
  return useMutation({
    mutationFn: async (input: ContactInput): Promise<Contact> => {
      const { data, error } = await supabase
        .from("contacts")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as Contact;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.contacts }),
  });
}

export function useUpdateContact() {
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Contact> }) => {
      const { data, error } = await supabase
        .from("contacts")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Contact;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.contacts }),
  });
}

export function useDeleteContact() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contacts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.contacts });
      queryClient.invalidateQueries({ queryKey: qk.streams });
    },
  });
}
