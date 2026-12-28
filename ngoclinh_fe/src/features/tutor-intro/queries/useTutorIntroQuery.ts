import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tutorIntroService } from '../services/tutor-intro.service';
import type { SaveTutorIntroInput } from '../types/tutor-intro.types';

export const tutorIntroKeys = {
  me: ['tutor-intro', 'me'] as const,
};

export function useTutorIntroMeQuery() {
  return useQuery({
    queryKey: tutorIntroKeys.me,
    queryFn: ({ signal }) => tutorIntroService.getMine(signal),
  });
}

export function useSaveTutorIntroMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveTutorIntroInput) =>
      tutorIntroService.saveMine(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(tutorIntroKeys.me, data);
    },
  });
}
