import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tutorContactsService } from '../services/tutor-contacts.service';
import type { TutorContactStatus } from '../types/tutor-contact.types';

export const tutorContactKeys = {
  all: ['tutor-contacts'] as const,
  list: (params: { status?: TutorContactStatus | ''; search?: string; page?: number }) =>
    ['tutor-contacts', params] as const,
};

export function useTutorContactsQuery(params: {
  status?: TutorContactStatus | '';
  search?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: tutorContactKeys.list(params),
    queryFn: ({ signal }) => tutorContactsService.listMine(params, signal),
  });
}

export function useUpdateTutorContactMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      tutor_note,
    }: {
      id: string;
      status: TutorContactStatus;
      tutor_note?: string;
    }) => tutorContactsService.updateMine(id, { status, tutor_note }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tutorContactKeys.all });
    },
  });
}

export function useDeleteTutorContactMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tutorContactsService.deleteMine(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tutorContactKeys.all });
    },
  });
}
